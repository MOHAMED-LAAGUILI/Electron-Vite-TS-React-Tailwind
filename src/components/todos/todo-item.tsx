import { gooeyToast } from "goey-toast";
import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { attempt } from "@/lib/attempt";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Todo, TodoPatch } from "../../../shared/schemas";
import { TodoForm } from "./todo-form";

export function TodoItem({ todo }: { todo: Todo }) {
   const { i18n, t } = useTranslation();
   const [editing, setEditing] = useState(false);
   const { completed, createdAt, description, id, title } = todo;

   const update = (patch: TodoPatch) => attempt(() => window.api.todos.update(id, patch));

   const remove = () =>
      attempt(async () => {
         await window.api.todos.remove(id);
         gooeyToast(t("todos.deleted"), {
            description: title,
            action: { label: t("todos.undo"), onClick: () => void attempt(() => window.api.todos.restore(todo)) },
         });
      });

   if (editing) {
      return (
         <li className="flex p-5">
            <TodoForm
               todo={todo}
               submitLabel={t("common.save")}
               onCancel={() => setEditing(false)}
               onSubmit={async values => {
                  const saved = await update(values);
                  if (saved) setEditing(false);
                  return saved;
               }}
            />
         </li>
      );
   }

   return (
      <li className="flex animate-page-in items-start gap-3 px-5 py-4">
         <Checkbox
            checked={completed}
            aria-label={t("todos.toggle", { title })}
            className="mt-0.5"
            onCheckedChange={checked => update({ completed: checked === true })}
         />
         <div className="min-w-0 flex-1 text-sm">
            <p className={cn("font-medium wrap-break-word", completed && "text-muted-foreground line-through")}>{title}</p>
            {description && <p className="mt-0.5 wrap-break-word text-muted-foreground">{description}</p>}
            <p className="mt-1 text-xs text-muted-foreground">{formatDate(createdAt, i18n.language)}</p>
         </div>
         <Button
            size="icon-lg"
            variant="ghost"
            aria-label={t("todos.edit", { title })}
            onClick={() => setEditing(true)}
         >
            <Pencil aria-hidden />
         </Button>
         <Button
            size="icon-lg"
            variant="ghost"
            aria-label={t("todos.delete", { title })}
            onClick={remove}
         >
            <Trash2 aria-hidden />
         </Button>
      </li>
   );
}
