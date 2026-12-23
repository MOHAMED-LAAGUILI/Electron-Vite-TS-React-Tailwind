import { randomUUID } from "node:crypto";
import Store from "electron-store";
import { type NewTodo, type Todo, type TodoPatch, todoSchema } from "../../shared/schemas";

const store = new Store<{ todos: unknown[] }>({ defaults: { todos: [] }, name: "todos" });

function read(): Todo[] {
   return store.get("todos").flatMap(item => todoSchema.safeParse(item).data ?? []);
}

export const todoStore = {
   add(input: NewTodo): Todo {
      const now = new Date().toISOString();
      const todo: Todo = { ...input, completed: false, createdAt: now, id: randomUUID(), updatedAt: now };
      store.set("todos", [...read(), todo]);
      return todo;
   },
   list: read,
   remove(id: string): void {
      store.set(
         "todos",
         read().filter(todo => todo.id !== id)
      );
   },
   /** Puts a removed todo back where it was; todos are kept in creation order. */
   restore(todo: Todo): void {
      const others = read().filter(({ id }) => id !== todo.id);
      store.set(
         "todos",
         [...others, todo].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      );
   },
   update(id: string, patch: TodoPatch): void {
      store.set(
         "todos",
         read().map(todo => (todo.id === id ? { ...todo, ...patch, updatedAt: new Date().toISOString() } : todo))
      );
   },
};
