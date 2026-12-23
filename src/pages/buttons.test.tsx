import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, expect, test } from "vitest";
import { initI18n } from "@/lib/i18n";
import ButtonsPage from "./buttons";

beforeAll(() => initI18n("en"));

test("shows each button, and the ripple button works without WebGL", async () => {
   render(<ButtonsPage />);
   for (const name of ["Primary button", "Ripple shader button", "Rainbow button", "Interactive hover button"])
      expect(screen.getByRole("region", { name })).toBeInTheDocument();

   const [, ripple] = screen.getAllByRole("button", { name: "Click me" });
   await userEvent.click(ripple as HTMLElement);
   expect(ripple?.querySelector(".animate-rippling")).toBeInTheDocument();
});
