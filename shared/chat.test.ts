import { expect, test } from "vitest";
import { isChatUrl, PROVIDERS } from "./chat";

test.each([
   ...Object.values(PROVIDERS).flatMap(({ url }) => url || []),
   "http://localhost:3001/v1",
   "http://[::1]:3001/v1",
   "https://llm.example.com/v1",
])("accepts %s", url => {
   expect(isChatUrl(url)).toBe(true);
});

test.each(["", "127.0.0.1", "http://example.com/v1", "http://localhost.example.com", "https://a:b@example.com", "file:///c:/x"])(
   "refuses %s",
   url => {
      expect(isChatUrl(url)).toBe(false);
   }
);
