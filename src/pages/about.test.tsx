import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, expect, test, vi } from "vitest";
import { initI18n } from "@/lib/i18n";
import { installFakeApi } from "@/test/fake-api";
import AboutPage from "./about";

beforeAll(() => initI18n("en"));

test("the check button turns off once there is nothing newer", async () => {
   installFakeApi();
   render(<AboutPage />);
   await userEvent.click(screen.getByRole("button", { name: "Check for updates" }));
   expect(await screen.findByRole("button", { name: "You have the latest version" })).toBeDisabled();
});

test("the check button can be used again when the check failed", async () => {
   const api = installFakeApi();
   vi.mocked(api.updates.check).mockResolvedValue("unreachable");
   render(<AboutPage />);
   await userEvent.click(screen.getByRole("button", { name: "Check for updates" }));
   expect(await screen.findByRole("button", { name: "Check for updates" })).toBeEnabled();
});

test("an available update can be installed from here", async () => {
   const api = installFakeApi({ update: { status: "available", version: "4.0.0" } });
   render(<AboutPage />);
   await userEvent.click(await screen.findByRole("button", { name: "Update to 4.0.0" }));
   expect(api.updates.install).toHaveBeenCalledOnce();
});
