import { expect, test } from "vitest";
import { LANGUAGES, resources, toLanguage } from "./i18n";

function keysOf(value: object, prefix = ""): string[] {
   return Object.entries(value).flatMap(([key, child]) =>
      // Languages have different plural forms, so compare keys without the plural suffix.
      typeof child === "object" ? keysOf(child, `${prefix}${key}.`) : `${prefix}${key.replace(/_(one|many|other)$/, "")}`
   );
}

test.each(LANGUAGES)("%s has exactly the same keys as English", language => {
   expect(new Set(keysOf(resources[language]))).toEqual(new Set(keysOf(resources.en)));
});

test("toLanguage falls back to English", () => {
   expect(toLanguage("fr-CA")).toBe("fr");
   expect(toLanguage("de-DE")).toBe("en");
});
