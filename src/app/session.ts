import { redirect, useRouteLoaderData } from "react-router";
import type { User } from "../../shared/schemas";

export const SESSION_ROUTE_ID = "session";

export async function requireUser(): Promise<User> {
   const user = await window.api.auth.getUser();
   if (!user) throw redirect("/login");
   return user;
}

/** The current user. Only valid below the session route. */
export function useUser(): User {
   const user = useRouteLoaderData<User>(SESSION_ROUTE_ID);
   if (!user) throw new Error("useUser needs the session route");
   return user;
}
