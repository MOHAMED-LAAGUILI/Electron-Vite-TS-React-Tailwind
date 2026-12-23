import Store from "electron-store";
import { type User, userSchema } from "../../shared/schemas";

const store = new Store<{ user?: unknown }>({ name: "auth" });

/** A local profile, not an account: there is no password and nothing leaves this computer. */
export const authStore = {
   clear(): void {
      store.delete("user");
   },
   get(): User | null {
      return userSchema.safeParse(store.get("user")).data ?? null;
   },
   set(user: User): void {
      store.set("user", user);
   },
};
