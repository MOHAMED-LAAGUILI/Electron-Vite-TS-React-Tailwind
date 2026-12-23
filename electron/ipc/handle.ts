import { ipcMain } from "electron";
import log from "electron-log/main";
import { z } from "zod";
import type { InvokeChannel, InvokeChannels } from "../../shared/ipc";
import { isTrustedUrl } from "../core/security";

type Args<C extends InvokeChannel> = Parameters<InvokeChannels[C]>;
type Result<C extends InvokeChannel> = ReturnType<InvokeChannels[C]>;
type Schemas<A extends unknown[]> = { [K in keyof A]: z.ZodType<A[K]> };

/**
 * Registers a channel. Calls from untrusted pages are refused, and arguments are validated
 * against `schemas` before the handler sees them.
 */
export function handle<C extends InvokeChannel>(
   channel: C,
   schemas: Schemas<Args<C>>,
   handler: (...args: Args<C>) => Result<C> | Promise<Result<C>>
): void {
   const argsSchema = z.tuple(schemas as unknown as [z.ZodType, ...z.ZodType[]]);
   ipcMain.handle(channel, async (event, ...args: unknown[]) => {
      if (!isTrustedUrl(event.senderFrame?.url ?? "")) throw new Error(`Untrusted sender for ${channel}`);
      try {
         return await handler(...(argsSchema.parse(args) as Args<C>));
      } catch (error) {
         log.error(`[ipc] ${channel} failed`, error);
         throw error;
      }
   });
}
