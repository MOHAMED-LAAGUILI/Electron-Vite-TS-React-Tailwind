import { expect, test } from "vitest";
import { formatClock, formatGigabytes, formatPercent, formatUptime } from "./format";

test("formatClock shows hours only once there are any", () => {
   expect(formatClock(9)).toBe("00:09");
   expect(formatClock(3725)).toBe("1:02:05");
});

test("formatUptime leaves out empty units but always shows minutes", () => {
   expect(formatUptime(30, "en")).toBe("0m");
   expect(formatUptime(2 * 86400 + 3 * 3600 + 4 * 60, "en")).toBe("2d 3h 4m");
});

test("sizes and percentages follow the language", () => {
   expect(formatGigabytes(16 * 1024 ** 3, "en")).toBe("16 GB");
   expect(formatPercent(0.256, "en")).toBe("26%");
   expect(formatPercent(0.256, "fr")).toMatch(/^26\s%$/);
});
