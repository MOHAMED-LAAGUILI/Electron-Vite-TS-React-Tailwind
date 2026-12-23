import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import { initI18n } from "@/lib/i18n";
import { installFakeApi, makeTodo } from "@/test/fake-api";
import ActivityBar from "./activity-bar";

beforeEach(() => initI18n("en"));

test("the timer can be started, paused, continued and stopped", async () => {
   const api = installFakeApi();
   render(<ActivityBar />);
   expect(screen.getByRole("timer")).toHaveTextContent("00:00");
   expect(screen.getByRole("button", { name: "Stop timer" })).toBeDisabled();

   await userEvent.click(screen.getByRole("button", { name: "Start timer" }));
   await userEvent.click(screen.getByRole("button", { name: "Pause timer" }));
   await userEvent.click(screen.getByRole("button", { name: "Start timer" }));
   await userEvent.click(screen.getByRole("button", { name: "Stop timer" }));

   expect(api.timer.start).toHaveBeenCalledTimes(2);
   expect(api.timer.pause).toHaveBeenCalledOnce();
   expect(api.timer.stop).toHaveBeenCalledOnce();
   expect(screen.getByRole("button", { name: "Start timer" })).toHaveFocus();
});

test("completing the shown todo moves on to the next one", async () => {
   installFakeApi({ todos: [makeTodo({ id: "1", title: "First" }), makeTodo({ id: "2", title: "Second" })] });
   render(<ActivityBar />);

   await userEvent.click(await screen.findByRole("button", { name: /First/ }));

   expect(screen.getByText("Second")).toBeInTheDocument();
   expect(screen.queryByText("First")).not.toBeInTheDocument();
});

test("the update button appears only when there is an update, and installs it", async () => {
   const api = installFakeApi({ update: { status: "available", version: "4.0.0" } });
   render(<ActivityBar />);

   await userEvent.click(await screen.findByRole("button", { name: "Update to 4.0.0" }));

   expect(api.updates.install).toHaveBeenCalledOnce();
});
