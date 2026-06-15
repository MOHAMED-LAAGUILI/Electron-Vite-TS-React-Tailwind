/* eslint-disable @typescript-eslint/no-unused-vars */
import { render, screen } from "@testing-library/react";
import { beforeAll, expect, test, vi } from "vitest";

// Mock the app Layout to avoid rendering router/sidebar internals in tests
vi.mock("@/components/layout/Layout", () => ({ default: ({ children }: any) => <div>{children}</div> }));

import Todos from "../Todos";

beforeAll(() => {
   // Provide a minimal stub of the electron preload API used by the component
   (global as any).window = (global as any).window || {};
   (global as any).window.todoAPI = {
      getAll: async (): Promise<any[]> => [],
      add: async (_todo: any): Promise<any[]> => [],
      update: async (_id: string, _updates: any): Promise<any[]> => [],
      delete: async (_id: string): Promise<any[]> => [],
      toggle: async (_id: string): Promise<any[]> => [],
   };
});

test("renders heading and add form", () => {
   render(<Todos />);
   expect(screen.getByText(/Todo List/i)).toBeInTheDocument();
   expect(screen.getByPlaceholderText(/Todo title/i)).toBeInTheDocument();
});
