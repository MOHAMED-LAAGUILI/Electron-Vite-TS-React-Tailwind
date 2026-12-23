import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeAll, expect, test } from "vitest";
import { SESSION_ROUTE_ID } from "@/app/session";
import { initI18n } from "@/lib/i18n";
import { installFakeApi } from "@/test/fake-api";
import { Sidebar } from "./sidebar";

beforeAll(() => initI18n("en"));

function renderSidebar() {
   installFakeApi();
   const loader = () => ({ email: "ada@example.com", name: "Ada" });
   render(
      <RouterProvider
         router={createMemoryRouter([{ element: <Sidebar />, id: SESSION_ROUTE_ID, HydrateFallback: () => null, loader, path: "/*" }])}
      />
   );
}

test("the button collapses the sidebar, whose items then show their names as tooltips", async () => {
   renderSidebar();

   await userEvent.click(await screen.findByRole("button", { name: "Collapse sidebar" }));
   expect(await screen.findByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();

   await userEvent.hover(screen.getByRole("link", { name: "Todos" }));
   expect(await screen.findByRole("tooltip")).toHaveTextContent("Todos");
});

test("the components group opens to show its pages, and closes again", async () => {
   renderSidebar();
   const group = await screen.findByRole("button", { name: "Components" });
   expect(group).toHaveAttribute("aria-expanded", "false");
   expect(screen.queryByRole("link", { name: "Buttons" })).not.toBeInTheDocument();

   await userEvent.click(group);
   await userEvent.click(screen.getByRole("link", { name: "Buttons" }));
   expect(await screen.findByRole("link", { current: "page", name: "Buttons" })).toBeInTheDocument();

   await userEvent.click(group);
   expect(screen.queryByRole("link", { name: "Buttons" })).not.toBeInTheDocument();
});

test("opens the settings over the page", async () => {
   renderSidebar();
   await userEvent.click(await screen.findByRole("button", { name: "Settings" }));
   expect(await screen.findByRole("dialog", { name: "Settings" })).toBeInTheDocument();
   await userEvent.click(screen.getByRole("button", { name: "Close" }));
   expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
