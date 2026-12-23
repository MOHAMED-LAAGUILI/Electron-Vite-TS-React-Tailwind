import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, expect, test, vi } from "vitest";
import { Toaster } from "@/components/toaster";
import { initI18n } from "@/lib/i18n";
import { installFakeApi, makeTodo } from "@/test/fake-api";
import type { Todo } from "../../shared/schemas";
import TodosPage from "./todos";

beforeAll(() => initI18n("en"));

function renderTodos(todos: Todo[] = []) {
   const api = installFakeApi({ todos });
   render(
      <>
         <TodosPage />
         <Toaster />
      </>
   );
   return { api, user: userEvent.setup() };
}

test("adds a todo and clears the form", async () => {
   const { user } = renderTodos();
   await screen.findByText("No todos here");

   await user.type(screen.getByLabelText("Title"), "Buy milk");
   await user.click(screen.getByRole("button", { name: "Add todo" }));

   expect(await screen.findByText("Buy milk")).toBeInTheDocument();
   expect(screen.getByLabelText("Title")).toHaveValue("");
   expect(screen.getByText("0 of 1 done")).toBeInTheDocument();
});

test("completing a todo updates the progress and the filters", async () => {
   const { user } = renderTodos([makeTodo()]);
   await user.click(await screen.findByRole("checkbox", { name: "Mark “Write tests” as done" }));
   expect(await screen.findByText("1 of 1 done")).toBeInTheDocument();

   await user.click(screen.getByRole("button", { name: "Open" }));
   expect(screen.queryByText("Write tests")).not.toBeInTheDocument();
});

test("edits a todo in place", async () => {
   const { user } = renderTodos([makeTodo()]);
   await user.click(await screen.findByRole("button", { name: "Edit “Write tests”" }));

   const row = within(screen.getByRole("listitem"));
   const title = row.getByLabelText("Title");
   expect(title).toHaveFocus();
   await user.clear(title);
   await user.type(title, "Write more tests");
   await user.click(row.getByRole("button", { name: "Save" }));

   expect(await screen.findByText("Write more tests")).toBeInTheDocument();
});

test("a deleted todo can be brought back", async () => {
   const { api, user } = renderTodos([makeTodo()]);
   await user.click(await screen.findByRole("button", { name: "Delete “Write tests”" }));
   await screen.findByText("No todos here");

   await user.click(await screen.findByRole("button", { name: "Undo" }));
   expect(api.todos.restore).toHaveBeenCalledWith(makeTodo());
   expect(await screen.findByRole("checkbox", { name: "Mark “Write tests” as done" })).toBeInTheDocument();
});

test("keeps what was typed and says so when saving fails", async () => {
   const { api, user } = renderTodos();
   vi.spyOn(console, "error").mockImplementation(() => undefined);
   vi.mocked(api.todos.add).mockRejectedValueOnce(new Error("disk full"));

   await user.type(screen.getByLabelText("Title"), "Buy milk");
   await user.click(screen.getByRole("button", { name: "Add todo" }));

   expect(await screen.findByText("Something went wrong")).toBeInTheDocument();
   expect(screen.getByLabelText("Title")).toHaveValue("Buy milk");
});
