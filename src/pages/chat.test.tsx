import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { beforeAll, expect, test } from "vitest";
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

test("asks for the key first, then opens the first chat with the message", async () => {
   const { api, router } = renderChat("/chat", { hasKey: false });
   await userEvent.type(await screen.findByLabelText("API key"), "my-key");
   await userEvent.click(screen.getByRole("button", { name: "Save" }));
   expect(api.chat.updateConnection).toHaveBeenCalledWith({ key: "my-key", url: "http://127.0.0.1:31415/v1" });

   await userEvent.type(await screen.findByRole("textbox", { name: "Write a message…" }), "One{Shift>}{Enter}{/Shift}two{Enter}");
   expect(api.chat.send).toHaveBeenCalledWith({ content: "One\ntwo" });
   await waitFor(() => expect(router.state.location.pathname).toBe("/chat/new"));
});

test("refuses an address that would send the key unencrypted", async () => {
   const { api } = renderChat("/chat", { hasKey: false });
   const url = await screen.findByLabelText("Server address");
   await userEvent.clear(url);
   await userEvent.type(url, "http://example.com");
   await userEvent.click(screen.getByRole("button", { name: "Save" }));
   expect(screen.getByRole("alert")).toHaveTextContent("https");
   expect(api.chat.updateConnection).not.toHaveBeenCalled();
});

test("shows an answer while it is written, and can stop it", async () => {
   const { api } = renderChat("/chat/1", { chats: [{ ...answered, streaming: true }] });
   expect(await screen.findByText("Hello")).toBeInTheDocument();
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
   expect(await screen.findByRole("alert")).toHaveTextContent("The models are busy");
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
