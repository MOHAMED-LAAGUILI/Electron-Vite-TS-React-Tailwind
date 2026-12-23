import type { ChatMessage } from "../../shared/schemas";

type Failure = NonNullable<ChatMessage["failure"]>;

export class ChatApiError extends Error {
   readonly failure: Failure;

   constructor(failure: Failure, message: string = failure, options?: ErrorOptions) {
      super(message, options);
      this.failure = failure;
   }
}

interface AnswerRequest {
   key: string;
   messages: ChatMessage[];
   model: string;
   signal: AbortSignal;
   url: string;
}

/** Asks an OpenAI-compatible server, such as FreeLLMAPI, and yields the answer piece by piece. */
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

/** The models that can answer now. */
export async function fetchModels(url: string, key: string): Promise<string[]> {
   const response = await request(`${trimSlash(url)}/models?available=true`, key, { signal: AbortSignal.timeout(10_000) });
   const { data } = (await response.json()) as { data?: { id?: unknown }[] };
   return (data ?? []).flatMap(({ id }) => (typeof id === "string" ? id : []));
}

async function request(url: string, key: string, init: RequestInit): Promise<Response> {
   const headers = { ...init.headers, Authorization: `Bearer ${key}` };
   // A redirect could lead the key and the conversation to another server.
   const response = await fetch(url, { ...init, headers, redirect: "error" }).catch(error => {
      throw new ChatApiError("unreachable", "The server did not answer", { cause: error });
   });
   if (response.ok) return response;
   let failure: Failure = "other";
   if (response.status === 401 || response.status === 403) failure = "unauthorized";
   if (response.status === 429 || response.status === 503) failure = "busy";
   throw new ChatApiError(failure, `HTTP ${response.status}: ${(await response.text()).slice(0, 500)}`);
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
