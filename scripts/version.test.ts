import { expect, test } from "vitest";
import { bumpVersion, compareVersions, highestVersion } from "./version";

test("bumpVersion resets the smaller parts", () => {
   expect(bumpVersion("v3.1.2", "patch")).toBe("3.1.3");
   expect(bumpVersion("3.1.2", "minor")).toBe("3.2.0");
   expect(bumpVersion("3.1.2", "major")).toBe("4.0.0");
   expect(() => bumpVersion("3.1", "patch")).toThrow();
});

test("versions compare as numbers, not as text", () => {
   expect(compareVersions("3.10.0", "3.9.9")).toBeGreaterThan(0);
   expect(highestVersion(["v3.9.0", "v3.10.0", "nightly", "v2.0.0"])).toBe("v3.10.0");
   expect(highestVersion([])).toBeUndefined();
});
