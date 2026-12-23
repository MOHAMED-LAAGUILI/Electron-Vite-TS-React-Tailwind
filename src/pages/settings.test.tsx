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
