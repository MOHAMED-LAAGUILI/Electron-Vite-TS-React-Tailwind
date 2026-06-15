/* eslint-disable @typescript-eslint/no-unused-vars */
import { render, screen } from "@testing-library/react";
import { beforeAll, expect, test, vi } from "vitest";

// Mock the app Layout to avoid rendering router/sidebar internals in tests
vi.mock("@/components/layout/Layout", () => ({ default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div> }));

import Todos from "../Todos";

beforeAll(() => {
   // Provide a minimal stub of the electron preload API used by the component
   type TodoAPI = {
      add: (_todo: unknown) => Promise<unknown[]>;
      delete: (_id: string) => Promise<unknown[]>;
      getAll: () => Promise<unknown[]>;
      toggle: (_id: string) => Promise<unknown[]>;
      update: (_id: string, _updates: unknown) => Promise<unknown[]>;
   };

   const g = global as unknown as { window?: Partial<{ todoAPI?: TodoAPI }> };
   g.window = g.window || {};
   g.window.todoAPI = {
      add: async (_todo: unknown) => [],
      delete: async (_id: string) => [],
      getAll: async () => [],
      toggle: async (_id: string) => [],
      update: async (_id: string, _updates: unknown) => [],
   };
});

test("renders heading and add form", () => {
   render(<Todos />);
   expect(screen.getByText(/Todo List/i)).toBeInTheDocument();
   expect(screen.getByPlaceholderText(/Todo title/i)).toBeInTheDocument();
});
