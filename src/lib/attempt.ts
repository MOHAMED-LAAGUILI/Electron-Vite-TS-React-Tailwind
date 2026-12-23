import { toast } from "sonner";
import i18n from "./i18n";

/** Runs a user action; if it fails, logs the reason and tells the user instead of failing silently. */
export async function attempt(action: () => Promise<unknown>): Promise<boolean> {
   try {
      await action();
      return true;
   } catch (error) {
      console.error(error);
      toast.error(i18n.t("error.action"));
      return false;
   }
}
