import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { beforeAll, expect, test } from "vitest";
import { initI18n } from "@/lib/i18n";
import { installFakeApi } from "@/test/fake-api";
import LoginPage from "./login";

beforeAll(() => initI18n("en"));

function renderLogin() {
   const api = installFakeApi();
   const router = createMemoryRouter(
      [
         { Component: LoginPage, path: "/login" },
         { element: "Home", path: "/" },
      ],
      { initialEntries: ["/login"] }
   );
   render(<RouterProvider router={router} />);
   return { api, user: userEvent.setup() };
}

test("signs in with the typed name and email", async () => {
   const { api, user } = renderLogin();
   await user.type(screen.getByLabelText("Name"), " Sam ");
   await user.type(screen.getByLabelText("Email"), "sam@example.com");
   await user.keyboard("{Enter}");
   expect(await screen.findByText("Home")).toBeInTheDocument();
   expect(api.auth.login).toHaveBeenCalledWith({ email: "sam@example.com", name: "Sam" });
});

test("signs in with a demo profile in one click", async () => {
   const { api, user } = renderLogin();
   await user.click(screen.getByRole("button", { name: "Ada Lovelace" }));
   expect(await screen.findByText("Home")).toBeInTheDocument();
   expect(api.auth.login).toHaveBeenCalledWith({ email: "ada@example.com", name: "Ada Lovelace" });
});
