import { render, screen } from "@testing-library/react";
import { beforeAll, expect, test } from "vitest";
import { initI18n } from "@/lib/i18n";
import { installFakeApi } from "@/test/fake-api";
import { UpdateDialog } from "./update-dialog";

beforeAll(() => initI18n("en"));

test("shows how far the download is", async () => {
   installFakeApi({ update: { percent: 40, status: "downloading", version: "4.0.0" } });
   render(<UpdateDialog />);
   expect(await screen.findByRole("dialog", { name: "Updating to 4.0.0" })).toBeInTheDocument();
   expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
});

test("has no percentage while installing", async () => {
   installFakeApi({ update: { status: "installing", version: "4.0.0" } });
   render(<UpdateDialog />);
   expect(await screen.findByRole("progressbar", { name: "Installing…" })).not.toHaveAttribute("aria-valuenow");
});
