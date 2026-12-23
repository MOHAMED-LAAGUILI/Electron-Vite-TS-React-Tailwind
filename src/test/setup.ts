import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { MotionGlobalConfig } from "motion/react";
import { afterEach } from "vitest";

afterEach(cleanup);

// The simulated browser has no animations, and the toasts use them.
MotionGlobalConfig.skipAnimations = true;
