import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { initI18n } from "@/lib/i18n";
import { installFakeApi } from "@/test/fake-api";
import SettingsPage from "./settings";

test("a switch saves its setting and shows the stored value", async () => {
   await initI18n("en");
   const api = installFakeApi();
   render(<SettingsPage />);

   const toggle = await screen.findByRole("switch", { name: "Activity bar" });
   expect(toggle).toBeChecked();
   await userEvent.click(toggle);

   expect(api.settings.update).toHaveBeenCalledWith({ activityBar: false });
   expect(toggle).not.toBeChecked();
});

test("changes the primary color", async () => {
   const api = installFakeApi();
   render(<SettingsPage />);
   expect(await screen.findByRole("radio", { name: "Clay" })).toBeChecked();

   await userEvent.click(screen.getByRole("radio", { name: "Blue" }));
   expect(api.settings.update).toHaveBeenCalledWith({ primaryColor: "blue" });
   expect(screen.getByRole("radio", { name: "Blue" })).toBeChecked();
});

test("changes the theme", async () => {
   const api = installFakeApi();
   render(<SettingsPage />);
   await userEvent.click(await screen.findByRole("button", { name: "Dark" }));
   expect(api.settings.update).toHaveBeenCalledWith({ theme: "dark" });
   expect(screen.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
});
