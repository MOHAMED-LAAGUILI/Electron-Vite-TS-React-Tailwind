import { expect, test, vi } from "vitest";
import { clampToArea } from "./activity-bar-window";

vi.mock("electron", () => ({ net: {}, protocol: {} }));

test.each([
   ["inside", 500, 300, [500, 300]],
   ["past the top left", 0, -50, [100, 0]],
   ["past the bottom right", 5000, 5000, [580, 740]],
])("clampToArea keeps a bar that is %s on screen", (_case, x, y, expected) => {
   expect(clampToArea(x, y, { height: 800, width: 1000, x: 100, y: 0 })).toEqual(expected);
});
