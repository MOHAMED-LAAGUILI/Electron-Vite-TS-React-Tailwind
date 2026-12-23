/** Where the FreeLLMAPI desktop app listens. */
export const DEFAULT_CHAT_URL = "http://127.0.0.1:31415/v1";

const LOCAL_HOSTS = ["127.0.0.1", "[::1]", "localhost"];

/** The API key is sent to this address, so it may only leave this computer encrypted. */
export function isChatUrl(url: string): boolean {
   if (!URL.canParse(url)) return false;
   const { hostname, password, protocol, username } = new URL(url);
   if (username || password) return false;
   return protocol === "https:" || (protocol === "http:" && LOCAL_HOSTS.includes(hostname));
}
