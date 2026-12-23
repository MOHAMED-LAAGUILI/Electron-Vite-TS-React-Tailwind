import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeAll, expect, test } from "vitest";
import { SESSION_ROUTE_ID } from "@/app/session";
import { initI18n } from "@/lib/i18n";
import { installFakeApi } from "@/test/fake-api";
import { Sidebar } from "./sidebar";

beforeAll(() => initI18n("en"));

test("the button collapses the sidebar, whose items then show their names as tooltips", async () => {
   installFakeApi();
   const loader = () => ({ email: "ada@example.com", name: "Ada" });
   render(
      <RouterProvider
         router={createMemoryRouter([{ element: <Sidebar />, id: SESSION_ROUTE_ID, HydrateFallback: () => null, loader, path: "/" }])}
      />
   );

   await userEvent.click(await screen.findByRole("button", { name: "Collapse sidebar" }));
   expect(await screen.findByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();

   await userEvent.hover(screen.getByRole("link", { name: "Todos" }));
   expect(await screen.findByRole("tooltip")).toHaveTextContent("Todos");
});
