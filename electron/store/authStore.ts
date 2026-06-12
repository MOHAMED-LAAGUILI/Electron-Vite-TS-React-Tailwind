import Store from "electron-store";

const store = new Store({
   name: "auth",
});

export interface User {
   id?: string;
   email?: string;
   name?: string;
}

export const authStore = {
   clearUser: (): void => {
      store.delete("user");
   },
   getUser: (): User | null => {
      return store.get("user", null) as User | null;
   },

   isAuthenticated: (): boolean => {
      return store.has("user");
   },

   setUser: (user: User): void => {
      store.set("user", user);
   },
};
