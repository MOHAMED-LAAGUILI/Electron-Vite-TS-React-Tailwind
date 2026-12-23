import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, expect, test } from "vitest";
import { DialogTrigger } from "@/components/ui/dialog";
import { initI18n } from "@/lib/i18n";
import { installFakeApi } from "@/test/fake-api";
import { SettingsDialog } from "./settings-dialog";

beforeAll(() => initI18n("en"));

async function openSettings(category: string) {
   const api = installFakeApi();
   render(
      <SettingsDialog>
         <DialogTrigger>Open</DialogTrigger>
      </SettingsDialog>
   );
   await userEvent.click(screen.getByRole("button", { name: "Open" }));
   expect(await screen.findByRole("searchbox", { name: "Search" })).toHaveFocus();
   await userEvent.click(screen.getByRole("button", { name: category }));
   return api;
}

test("a switch saves its setting and shows the stored value", async () => {
   const api = await openSettings("General");
   const toggle = screen.getByRole("switch", { name: "Activity bar" });
   expect(toggle).toBeChecked();
   await userEvent.click(toggle);

   expect(api.settings.update).toHaveBeenCalledWith({ activityBar: false });
   expect(toggle).not.toBeChecked();
});

test("changes the primary color", async () => {
   const api = await openSettings("Appearance");
   expect(screen.getByRole("radio", { name: "Clay" })).toBeChecked();

   await userEvent.click(screen.getByRole("radio", { name: "Blue" }));
   expect(api.settings.update).toHaveBeenCalledWith({ primaryColor: "blue" });
   expect(screen.getByRole("radio", { name: "Blue" })).toBeChecked();
});

test("changes the theme", async () => {
   const api = await openSettings("Appearance");
   await userEvent.click(screen.getByRole("button", { name: "Dark" }));
   expect(api.settings.update).toHaveBeenCalledWith({ theme: "dark" });
   expect(screen.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
});

test("the search finds settings of every category", async () => {
   await openSettings("Appearance");
   const search = screen.getByRole("searchbox", { name: "Search" });
   await userEvent.type(search, "LOGIN");
   expect(screen.getByRole("switch", { name: "Launch at login" })).toBeInTheDocument();
   expect(screen.queryByRole("radio", { name: "Clay" })).not.toBeInTheDocument();

   await userEvent.type(search, " nothing like it");
   expect(screen.getByText("No settings found.")).toBeInTheDocument();
});
