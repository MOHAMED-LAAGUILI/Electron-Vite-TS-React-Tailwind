export const PROVIDER_IDS = ["freellmapi", "gemini", "ollama", "groq", "openrouter", "mistral", "cerebras", "custom"] as const;
export type ProviderId = (typeof PROVIDER_IDS)[number];

interface Provider {
   /** Whether the user may change the address. */
   editableUrl?: true;
   key: "none" | "optional" | "required";
   /** Where to get a key, or the app itself. */
   link?: string;
   /** Null for the custom server, whose name is translated. */
   name: string | null;
   url: string;
}

/** Every provider offers the API of OpenAI at its address. */
export const PROVIDERS: Record<ProviderId, Provider> = {
   cerebras: { key: "required", link: "https://cloud.cerebras.ai", name: "Cerebras", url: "https://api.cerebras.ai/v1" },
   custom: { editableUrl: true, key: "optional", name: null, url: "" },
   freellmapi: {
      editableUrl: true,
      key: "required",
      link: "https://github.com/tashfeenahmed/freellmapi",
      name: "FreeLLMAPI",
      url: "http://127.0.0.1:31415/v1",
   },
   gemini: {
      key: "required",
      link: "https://aistudio.google.com/apikey",
      name: "Google AI Studio",
      url: "https://generativelanguage.googleapis.com/v1beta/openai",
   },
   groq: { key: "required", link: "https://console.groq.com/keys", name: "Groq", url: "https://api.groq.com/openai/v1" },
   mistral: { key: "required", link: "https://console.mistral.ai/api-keys", name: "Mistral", url: "https://api.mistral.ai/v1" },
   ollama: { editableUrl: true, key: "none", link: "https://ollama.com/download", name: "Ollama", url: "http://127.0.0.1:11434/v1" },
   openrouter: { key: "required", link: "https://openrouter.ai/settings/keys", name: "OpenRouter", url: "https://openrouter.ai/api/v1" },
};

const LOCAL_HOSTS = ["127.0.0.1", "[::1]", "localhost"];

/** API keys are sent to these addresses, so they may only leave this computer encrypted. */
export function isChatUrl(url: string): boolean {
   if (!URL.canParse(url)) return false;
   const { hostname, password, protocol, username } = new URL(url);
   if (username || password) return false;
   return protocol === "https:" || (protocol === "http:" && LOCAL_HOSTS.includes(hostname));
}
