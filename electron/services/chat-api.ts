import type { ProviderId } from "../../shared/chat";
import type { ChatFailure, ChatMessage } from "../../shared/schemas";
import type { ChatServer } from "../store/chat-provider-store";

export class ChatApiError extends Error {
   readonly failure: ChatFailure;

   constructor(failure: ChatFailure, message: string = failure, options?: ErrorOptions) {
      super(message, options);
      this.failure = failure;
   }
}

export function toFailure(error: unknown): ChatFailure {
   return error instanceof ChatApiError ? error.failure : "other";
}

interface AnswerRequest extends ChatServer {
   messages: ChatMessage[];
   model: string;
   signal: AbortSignal;
}

/** Asks an OpenAI-compatible server and yields the answer piece by piece. */
export async function* streamAnswer({ key, messages, model, signal, url }: AnswerRequest): AsyncGenerator<string> {
   const response = await request(`${trimSlash(url)}/chat/completions`, key, {
      body: JSON.stringify({
         messages: messages.filter(({ content }) => content).map(({ content, role }) => ({ content, role })),
         model,
         stream: true,
      }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
      signal,
   });
   if (!response.body) return;

   for await (const line of readLines(response.body)) {
      if (!line.startsWith("data:")) continue;
      const data = line.slice("data:".length).trim();
      if (data === "[DONE]") return;
      const chunk = JSON.parse(data) as { choices?: { delta?: { content?: unknown } }[]; error?: unknown };
      if (chunk.error) throw new ChatApiError("other", JSON.stringify(chunk.error));
      // The last chunk has no choices, only the usage.
      const text = chunk.choices?.[0]?.delta?.content;
      if (typeof text === "string" && text) yield text;
   }
}

interface ListedModel {
   architecture?: { output_modalities?: string[] };
   id?: unknown;
   pricing?: { completion?: string; prompt?: string };
}

const NOT_FOR_CHAT =
   /(^|[-_/])(aqa|audio|embed\w*|guard|image\w*|live|lyria|moderation|ocr|orpheus|rerank\w*|transcribe|tts|veo|voxtral|whisper)([-_/:.]|$)/i;

/** The models that can chat now. Where a server tells prices, only the free ones. */
export async function fetchModels(provider: ProviderId, { key, url }: ChatServer): Promise<string[]> {
   // FreeLLMAPI also lists models without a working key. Others, such as Google, refuse the unknown parameter.
   const query = provider === "freellmapi" ? "?available=true" : "";
   const response = await request(`${trimSlash(url)}/models${query}`, key, { signal: AbortSignal.timeout(10_000) });
   const { data } = (await response.json()) as { data?: ListedModel[] | null };
   const ids = (data ?? []).flatMap(({ architecture, id, pricing }) => {
      if (typeof id !== "string" || NOT_FOR_CHAT.test(id)) return [];
      if (architecture?.output_modalities?.some(modality => modality !== "text")) return [];
      if (pricing && (Number(pricing.prompt) !== 0 || Number(pricing.completion) !== 0)) return [];
      return id.replace(/^models\//, "");
   });
   return [...new Set(ids)];
}

/** For a server whose list of models is public, and so says nothing about the key. */
export async function checkOpenRouterKey({ key, url }: ChatServer): Promise<void> {
   await request(`${trimSlash(url)}/key`, key, { signal: AbortSignal.timeout(10_000) });
}

async function request(url: string, key: string | null, init: RequestInit): Promise<Response> {
   const headers = { ...init.headers, ...(key && { Authorization: `Bearer ${key}` }) };
   // A redirect could lead the key and the conversation to another server.
   const response = await fetch(url, { ...init, headers, redirect: "error" }).catch(error => {
      throw new ChatApiError("unreachable", "The server did not answer", { cause: error });
   });
   if (response.ok) return response;
   const details = (await response.text()).slice(0, 500);
   let failure: ChatFailure = "other";
   // Google answers 400 to a wrong key.
   if ([401, 403].includes(response.status) || (response.status === 400 && /api key/i.test(details))) failure = "unauthorized";
   if (response.status === 429 || response.status === 503) failure = "busy";
   throw new ChatApiError(failure, `HTTP ${response.status}: ${details}`);
}

async function* readLines(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
   const decoder = new TextDecoder();
   let rest = "";
   for await (const bytes of body) {
      const lines = (rest + decoder.decode(bytes, { stream: true })).split("\n");
      rest = lines.pop() ?? "";
      yield* lines;
   }
   if (rest) yield rest;
}

function trimSlash(url: string): string {
   return url.replace(/\/+$/, "");
}
