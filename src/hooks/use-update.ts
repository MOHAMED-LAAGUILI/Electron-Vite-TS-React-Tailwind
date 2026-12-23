import { useLiveValue } from "./use-live-value";

/** The newer version, if there is one, and how far its installation has got. */
export const useUpdate = () => useLiveValue(window.api.updates.get, window.api.updates.onChange) ?? { status: "none" as const };
