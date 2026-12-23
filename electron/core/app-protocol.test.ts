import path from "node:path";
import { expect, test, vi } from "vitest";

vi.mock("electron", () => ({ net: {}, protocol: {} }));

import { resolveInside } from "./app-protocol";

const root = path.resolve("/app/dist");

test("resolves files inside the root", () => {
   expect(resolveInside(root, "/assets/index.js")).toBe(path.join(root, "assets", "index.js"));
});

test.each(["/../secret.txt", "/%2e%2e/secret.txt", "/..%5csecret.txt", "/a/../../../secret.txt", "/C:/Windows/win.ini"])(
   "%s never leaves the root",
   pathname => {
      const file = resolveInside(root, pathname);
      expect(file === null || file.startsWith(root + path.sep)).toBe(true);
   }
);
