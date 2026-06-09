import Store from "electron-store";

const store = new Store({
   name: "todos",
});

export interface Todo {
   id: string;
   title: string;
   description?: string;
   completed: boolean;
   createdAt: string;
   updatedAt: string;
}

export const todoStore = {
   add: (todo: Todo): void => {
      const todos = store.get("todos", []) as Todo[];
      todos.push(todo);
      store.set("todos", todos);
   },

   delete: (id: string): void => {
      const todos = store.get("todos", []) as Todo[];
      const filtered = todos.filter(t => t.id !== id);
      store.set("todos", filtered);
   },
   getAll: (): Todo[] => {
      return store.get("todos", []) as Todo[];
   },

   toggle: (id: string): void => {
      const todos = store.get("todos", []) as Todo[];
      const index = todos.findIndex(t => t.id === id);
      if (index !== -1) {
         todos[index] = {
            ...todos[index],
            completed: !todos[index].completed,
            updatedAt: new Date().toISOString(),
         };
         store.set("todos", todos);
      }
   },

   update: (id: string, updates: Partial<Todo>): void => {
      const todos = store.get("todos", []) as Todo[];
      const index = todos.findIndex(t => t.id === id);
      if (index !== -1) {
         todos[index] = { ...todos[index], ...updates, updatedAt: new Date().toISOString() };
         store.set("todos", todos);
      }
   },
};
