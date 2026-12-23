import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { beforeAll, expect, test, vi } from "vitest";
import { SESSION_ROUTE_ID } from "@/app/session";
import { ChatList } from "@/components/chat/chat-list";
import { initI18n } from "@/lib/i18n";
import { installFakeApi } from "@/test/fake-api";
import ChatPage from "./chat";

beforeAll(() => initI18n("en"));

function renderChat(path: string, initial?: Parameters<typeof installFakeApi>[0]) {
   const api = installFakeApi(initial);
   const layout = (
      <>
         <ChatList />
         <Outlet />
      </>
   );
   const router = createMemoryRouter(
      [
         {
            children: [{ element: <ChatPage />, path: "/chat/:chatId?" }],
            element: layout,
            HydrateFallback: () => null,
            id: SESSION_ROUTE_ID,
            loader: () => ({ email: "ada@example.com", name: "Ada Lovelace" }),
         },
      ],
      { initialEntries: [path] }
   );
   render(<RouterProvider router={router} />);
   return { api, router };
}

const answered = {
   id: "1",
   messages: [
      { content: "Hi", id: "a", role: "user" as const },
      { content: "**Hello** <b>you</b> ![x](https://example.com/x.png)\n\n```js\nlet a;\n```", id: "b", role: "assistant" as const },
   ],
   streaming: false,
};

async function openProvider(name: string) {
   await userEvent.click(await screen.findByRole("button", { name: `Connect ${name}` }));
   return screen.findByRole("dialog", { name });
}

test("connects a provider first, then opens the first chat with the message", async () => {
   const { api, router } = renderChat("/chat", { connected: false });
   await openProvider("Google AI Studio");
   expect(screen.queryByLabelText("Server address")).not.toBeInTheDocument();
   await userEvent.type(screen.getByLabelText("API key"), "my-key");
   await userEvent.click(screen.getByRole("button", { name: "Connect" }));
   expect(api.chat.connect).toHaveBeenCalledWith({ key: "my-key", provider: "gemini" });

   await userEvent.type(await screen.findByRole("textbox", { name: "Write a message…" }), "One{Shift>}{Enter}{/Shift}two{Enter}");
   expect(api.chat.send).toHaveBeenCalledWith({ content: "One\ntwo" });
   await waitFor(() => expect(router.state.location.pathname).toBe("/chat/new"));
});

test("keeps the window open and says why a provider was not connected", async () => {
   const { api } = renderChat("/chat", { connected: false });
   await openProvider("Ollama");
   expect(screen.queryByLabelText("API key")).not.toBeInTheDocument();
   vi.mocked(api.chat.connect).mockResolvedValueOnce("unreachable");
   await userEvent.click(screen.getByRole("button", { name: "Connect" }));
   expect(await screen.findByRole("alert")).toHaveTextContent("did not answer");

   const url = screen.getByLabelText("Server address");
   await userEvent.clear(url);
   await userEvent.type(url, "http://example.com");
   await userEvent.click(screen.getByRole("button", { name: "Connect" }));
   expect(screen.getByRole("alert")).toHaveTextContent("https");
   expect(api.chat.connect).toHaveBeenCalledTimes(1);
});

test("shows an answer while it is written, and can stop it", async () => {
   const { api } = renderChat("/chat/1", { chats: [{ ...answered, streaming: true }] });
   expect((await screen.findByText("Hello")).className).toBe("animate-word-in");
   expect(screen.queryByRole("button", { name: "Send" })).not.toBeInTheDocument();
   await userEvent.click(screen.getByRole("button", { name: "Stop" }));
   expect(api.chat.stop).toHaveBeenCalledWith("1");

   act(() => api.setChat(answered));
   await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
   expect(api.chat.retry).toHaveBeenCalledWith("1");
});

test("formats an answer without loading its images or running its HTML", async () => {
   renderChat("/chat/1", { chats: [answered] });
   expect((await screen.findByText("Hello")).tagName).toBe("STRONG");
   expect(screen.getByText(/<b>you<\/b>/)).toBeInTheDocument();
   expect(screen.queryByRole("img")).not.toBeInTheDocument();
   expect(screen.getByText("js")).toBeInTheDocument();
});

test("says why an answer failed", async () => {
   const failed = { content: "", failure: "busy" as const, id: "b", role: "assistant" as const };
   renderChat("/chat/1", { chats: [{ ...answered, messages: [failed] }] });
   expect(await screen.findByRole("alert")).toHaveTextContent("The provider is busy");
});

test("renames a chat, and leaves the open one when it is deleted", async () => {
   const { api, router } = renderChat("/chat/1", { chats: [answered] });
   const choose = async (item: string) => {
      await userEvent.click(await screen.findByRole("button", { name: /^Options for/ }));
      await userEvent.click(await screen.findByRole("menuitem", { name: item }));
   };
   await choose("Rename");
   const field = await screen.findByRole("textbox", { name: "Rename" });
   await userEvent.clear(field);
   await userEvent.type(field, "Greetings{Enter}");
   expect(api.chat.rename).toHaveBeenCalledExactlyOnceWith("1", "Greetings");
   expect(await screen.findByRole("link", { name: "Greetings" })).toBeInTheDocument();

   await choose("Delete");
   await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
   expect(api.chat.remove).toHaveBeenCalledWith("1");
   await waitFor(() => expect(router.state.location.pathname).toBe("/chat"));
});
