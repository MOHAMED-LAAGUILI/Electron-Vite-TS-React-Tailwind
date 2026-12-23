import { beforeEach, expect, test, vi } from "vitest";
import type { Chat } from "../../shared/ipc";

const { broadcast, files } = vi.hoisted(() => ({ broadcast: vi.fn(), files: new Map<string, Record<string, unknown>>() }));
vi.mock("electron", () => ({
   safeStorage: {
      decryptStringAsync: async (data: Buffer) => ({ result: data.toString().replace("encrypted:", "") }),
      encryptStringAsync: async (text: string) => Buffer.from(`encrypted:${text}`),
   },
}));
vi.mock("electron-log/main", () => ({ default: { error: vi.fn() } }));
vi.mock("../ipc/broadcast", () => ({ broadcast }));
vi.mock("electron-store", () => ({
   default: class {
      name: string;
      constructor({ defaults = {}, name }: { defaults?: Record<string, unknown>; name: string }) {
         this.name = name;
         files.set(name, { ...defaults });
      }
      clear() {
         files.set(this.name, {});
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
const encode = (text: string) => new TextEncoder().encode(text);
const fetchMock = vi.fn<typeof fetch>();

let chat: typeof import("./chat");
let connection: typeof import("../store/chat-connection-store").chatConnectionStore;

beforeEach(async () => {
   vi.resetModules();
   files.clear();
   broadcast.mockReset();
   fetchMock.mockReset();
   vi.stubGlobal("fetch", fetchMock);
   chat = await import("./chat");
   ({ chatConnectionStore: connection } = await import("../store/chat-connection-store"));
   await connection.update({ key: "secret" });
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

test("the key is stored encrypted, never handed out, and dropped for another server", async () => {
   expect(JSON.stringify(files.get("chat-connection"))).not.toContain("secret");
   expect(connection.get()).toEqual({ hasKey: true, model: "auto", url: "http://127.0.0.1:31415/v1" });

   await connection.update({ model: "model-a", url: "http://127.0.0.1:31415/v2" });
   expect(await connection.getKey()).toBe("secret");
   await connection.update({ url: "https://llm.example.com/v1" });
   expect(connection.get()).toEqual({ hasKey: false, model: "auto", url: "https://llm.example.com/v1" });

   const id = chat.sendMessage({ content: "Hi" });
   await ended(id);
   expect((chat.getChat(id) as Chat).messages[1]?.failure).toBe("unauthorized");
   expect(fetchMock).not.toHaveBeenCalled();
});
