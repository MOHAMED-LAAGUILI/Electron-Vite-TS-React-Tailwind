import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Todo } from "../../../shared/schemas";

interface TodoFormProps {
   onCancel?: () => void;
   /** Resolves to whether the todo was saved; the form is cleared only then. */
   onSubmit: (values: { description: string; title: string }) => Promise<boolean>;
   submitLabel: string;
   todo?: Todo;
}

export function TodoForm({ onCancel, onSubmit, submitLabel, todo }: TodoFormProps) {
   const { t } = useTranslation();
   const id = useId();

   const submit = async (form: HTMLFormElement) => {
      const data = new FormData(form);
      const saved = await onSubmit({ description: String(data.get("description")).trim(), title: String(data.get("title")).trim() });
      if (saved) form.reset();
   };

   return (
      <form
         className="grow space-y-3"
         onSubmit={event => {
            event.preventDefault();
            void submit(event.currentTarget);
         }}
         onKeyDown={event => {
            if (event.key === "Escape") onCancel?.();
         }}
      >
         <div className="space-y-1.5">
            <Label htmlFor={`${id}-title`}>{t("todos.title")}</Label>
            <Input
               id={`${id}-title`}
               name="title"
               // Opening the editor is an explicit request to type in it.
               autoFocus={Boolean(todo)}
               defaultValue={todo?.title}
               maxLength={200}
               pattern=".*\S.*"
               placeholder={t("todos.titlePlaceholder")}
               required
            />
         </div>
         <div className="space-y-1.5">
            <Label htmlFor={`${id}-description`}>{t("todos.description")}</Label>
            <Input
               id={`${id}-description`}
               name="description"
               defaultValue={todo?.description}
               maxLength={2000}
               placeholder={t("todos.descriptionPlaceholder")}
            />
         </div>
         <div className="flex gap-2">
            <Button
               type="submit"
               size="lg"
            >
               {submitLabel}
            </Button>
            {onCancel && (
               <Button
                  size="lg"
                  variant="outline"
                  onClick={onCancel}
               >
                  {t("common.cancel")}
               </Button>
            )}
         </div>
      </form>
   );
}
