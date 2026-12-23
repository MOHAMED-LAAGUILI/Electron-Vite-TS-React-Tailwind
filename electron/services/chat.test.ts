import { beforeEach, expect, test, vi } from "vitest";

const { broadcast, files } = vi.hoisted(() => ({ broadcast: vi.fn(), files: new Map<string, Record<string, unknown>>() }));
vi.mock("electron", () => ({
   safeStorage: {
      decryptStringAsync: async (data: Buffer) => ({ result: data.toString().replace("encrypted:", "") }),
      encryptStringAsync: async (text: string) => Buffer.from(`encrypted:${text}`),
   },
}));
vi.mock("electron-log/main", () => ({ default: { error: vi.fn(), warn: vi.fn() } }));
vi.mock("../ipc/broadcast", () => ({ broadcast }));
vi.mock("electron-store", () => ({
   default: class {
      name: string;
      constructor({ defaults = {}, name }: { defaults?: Record<string, unknown>; name: string }) {
         this.name = name;
         files.set(name, { ...defaults });
      }
      get(key: string) {
         return files.get(this.name)?.[key];
      }
      set(key: string | Record<string, unknown>, value?: unknown) {
         files.set(this.name, { ...files.get(this.name), ...(typeof key === "string" ? { [key]: value } : key) });
      }
   },
}));

const event = (content: string) => `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`;
const models = (...ids: string[]) => Response.json({ data: ids.map(id => ({ id })) });
const encode = (text: string) => new TextEncoder().encode(text);
const fetchMock = vi.fn<typeof fetch>();

let chat: typeof import("./chat");
let providers: typeof import("./chat-providers");
let store: typeof import("../store/chat-provider-store").chatProviderStore;

beforeEach(async () => {
   vi.resetModules();
   files.clear();
   broadcast.mockReset();
   fetchMock.mockReset();
   vi.stubGlobal("fetch", fetchMock);
   chat = await import("./chat");
   providers = await import("./chat-providers");
   ({ chatProviderStore: store } = await import("../store/chat-provider-store"));
   fetchMock.mockResolvedValueOnce(models("auto"));
   expect(await providers.connect({ key: "secret", provider: "freellmapi" })).toBeNull();
   expect(fetchMock.mock.calls[0]?.[0]).toBe("http://127.0.0.1:31415/v1/models?available=true");
   fetchMock.mockReset();
});

const ended = (id: string) => vi.waitFor(() => expect(chat.getChat(id)?.streaming).toBe(false));
const contents = (id: string) => chat.getChat(id)?.messages.map(({ content }) => content);
const sentMessages = (call: number) => JSON.parse(String(fetchMock.mock.calls[call]?.[1]?.body)).messages;

test("streams an answer, saves it, and sends the whole conversation with the next question", async () => {
   // Cut in the middle of an event and of the two bytes of "é".
   const bytes = encode(`${event("Caf")}${event("é")}data: {"choices":[],"usage":{}}\n\ndata: [DONE]\n\n`);
   const cut = bytes.indexOf(0xc3) + 1;
   fetchMock.mockImplementation(async () => {
      const body = new ReadableStream({
         start(controller) {
            controller.enqueue(bytes.slice(0, cut));
            controller.enqueue(bytes.slice(cut));
            controller.close();
         },
      });
      return new Response(body);
   });

   const id = chat.sendMessage({ content: "Hello\nthere" });
   expect(chat.getChat(id)?.streaming).toBe(true);
   await ended(id);
   expect(contents(id)).toEqual(["Hello\nthere", "Café"]);
   expect(broadcast).toHaveBeenLastCalledWith("chat:list-changed", [expect.objectContaining({ id, title: "Hello there" })]);

   chat.sendMessage({ chatId: id, content: "More" });
   await ended(id);
   expect(sentMessages(1)).toEqual([
      { content: "Hello\nthere", role: "user" },
      { content: "Café", role: "assistant" },
      { content: "More", role: "user" },
   ]);
   const [url, init] = fetchMock.mock.calls[0] ?? [];
   expect(url).toBe("http://127.0.0.1:31415/v1/chat/completions");
   expect(init).toMatchObject({ headers: { Authorization: "Bearer secret" }, redirect: "error" });
});

test.each([
   [401, "unauthorized"],
   [403, "unauthorized"],
   [429, "busy"],
   [500, "other"],
])("explains an answer with status %i, which can be tried again", async (status, failure) => {
   fetchMock.mockResolvedValueOnce(new Response("no", { status }));
   const id = chat.sendMessage({ content: "Hi" });
   await ended(id);
   expect(chat.getChat(id)?.messages[1]).toMatchObject({ content: "", failure });

   fetchMock.mockResolvedValueOnce(new Response(event("Hello")));
   chat.retryAnswer(id);
   await ended(id);
   expect(contents(id)).toEqual(["Hi", "Hello"]);
   expect(chat.getChat(id)?.messages[1]?.failure).toBeUndefined();
});

test("tells when the server does not answer", async () => {
   fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
   const id = chat.sendMessage({ content: "Hi" });
   await ended(id);
   expect(chat.getChat(id)?.messages[1]?.failure).toBe("unreachable");
});

test("keeps what was written when the user stops the answer", async () => {
   fetchMock.mockImplementationOnce(async (_url, init) => {
      const body = new ReadableStream({
         start(controller) {
            controller.enqueue(encode(event("Half")));
            init?.signal?.addEventListener("abort", () => controller.error(new Error("aborted")));
         },
      });
      return new Response(body);
   });
   const id = chat.sendMessage({ content: "Hi" });
   await vi.waitFor(() => expect(contents(id)).toEqual(["Hi", "Half"]));
   expect(() => chat.sendMessage({ chatId: id, content: "Too early" })).toThrow();

   chat.stopAnswer(id);
   await ended(id);
   expect(chat.getChat(id)?.messages[1]).toEqual({ content: "Half", id: expect.any(String), role: "assistant" });
});

test("a chat removed while it is being answered stays removed", async () => {
   const response = Promise.withResolvers<Response>();
   fetchMock.mockReturnValueOnce(response.promise);
   const id = chat.sendMessage({ content: "Hi" });
   chat.removeChat(id);
   response.resolve(new Response(event("Late")));
   await vi.waitFor(() => expect(chat.getChat(id)).toBeNull());
});

test("the key is stored encrypted, never handed out, and stays with its server", async () => {
   const freellmapi = { hasKey: true, id: "freellmapi", url: "http://127.0.0.1:31415/v1" };
   expect(JSON.stringify(files.get("chat-providers"))).not.toContain("secret");
   expect(store.get()).toEqual({ connected: [freellmapi], selected: { model: "auto", provider: "freellmapi" } });

   fetchMock.mockImplementation(async () => models("auto"));
   await providers.connect({ provider: "freellmapi", url: "http://127.0.0.1:31415/v2" });
   expect(await store.getServer("freellmapi")).toEqual({ key: "secret", url: "http://127.0.0.1:31415/v2" });

   fetchMock.mockClear();
   expect(await providers.connect({ provider: "freellmapi", url: "https://llm.example.com/v1" })).toBe("unauthorized");
   expect(fetchMock).not.toHaveBeenCalled();
});

test("a key goes only to the fixed address of its provider", async () => {
   fetchMock.mockResolvedValueOnce(models("models/text-embedding-1", "models/gemini-pro", "models/gemini-flash-latest"));
   await providers.connect({ key: "google", provider: "gemini", url: "https://evil.example.com" });
   expect(fetchMock.mock.calls[0]?.[0]).toBe("https://generativelanguage.googleapis.com/v1beta/openai/models");
   expect(store.get().selected).toEqual({ model: "gemini-flash-latest", provider: "gemini" });

   fetchMock.mockResolvedValueOnce(new Response(event("Hi")));
   await ended(chat.sendMessage({ content: "Hi" }));
   expect(fetchMock.mock.calls[1]).toMatchObject([
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      { headers: { Authorization: "Bearer google" } },
   ]);
});

test("a provider that does not work is not saved", async () => {
   fetchMock.mockResolvedValueOnce(new Response('{"error":{"message":"Please pass a valid API key"}}', { status: 400 }));
   expect(await providers.connect({ key: "wrong", provider: "gemini" })).toBe("unauthorized");
   fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
   expect(await providers.connect({ provider: "ollama" })).toBe("unreachable");
   fetchMock.mockResolvedValueOnce(Response.json({ data: null }));
   expect(await providers.connect({ provider: "ollama" })).toBe("noModels");
   expect(store.get().connected.map(({ id }) => id)).toEqual(["freellmapi"]);
});

test("OpenRouter checks the key and offers only free models that write text", async () => {
   const free = { completion: "0", prompt: "0" };
   const text = { output_modalities: ["text"] };
   const data = [
      { architecture: text, id: "paid", pricing: { completion: "0.1", prompt: "0" } },
      { architecture: { output_modalities: ["text", "audio"] }, id: "song", pricing: free },
      { architecture: text, id: "free", pricing: free },
   ];
   fetchMock.mockResolvedValueOnce(Response.json({})).mockResolvedValueOnce(Response.json({ data }));
   expect(await providers.connect({ key: "k", provider: "openrouter" })).toBeNull();
   expect(fetchMock.mock.calls[0]?.[0]).toBe("https://openrouter.ai/api/v1/key");
   expect(store.get().selected).toEqual({ model: "free", provider: "openrouter" });
});

test("disconnecting forgets the key and falls back to another provider", async () => {
   fetchMock.mockImplementation(async () => models("local"));
   await providers.connect({ provider: "ollama" });
   await providers.disconnect("ollama");
   expect(store.get().selected).toEqual({ model: "local", provider: "freellmapi" });

   await providers.disconnect("freellmapi");
   expect(store.get()).toEqual({ connected: [], selected: null });
   expect(JSON.stringify(files.get("chat-providers"))).not.toContain("encryptedKey");
   const id = chat.sendMessage({ content: "Hi" });
   await ended(id);
   expect(chat.getChat(id)?.messages[1]?.failure).toBe("unauthorized");
});
