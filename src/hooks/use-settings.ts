import { useLiveValue } from "./use-live-value";

export const useSettings = () => useLiveValue(window.api.settings.get, window.api.settings.onChange);
