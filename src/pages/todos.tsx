import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/page-header";
import { Segmented } from "@/components/segmented";
import { TodoForm } from "@/components/todos/todo-form";
import { TodoItem } from "@/components/todos/todo-item";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { useTodos } from "@/hooks/use-todos";
import { attempt } from "@/lib/attempt";
import type { Todo } from "../../shared/schemas";

const FILTERS = {
   all: () => true,
   done: (todo: Todo) => todo.completed,
   open: (todo: Todo) => !todo.completed,
};
type Filter = keyof typeof FILTERS;
const FILTER_ORDER: readonly Filter[] = ["all", "open", "done"];

export default function TodosPage() {
   const { t } = useTranslation();
   const todos = useTodos();
   const [filter, setFilter] = useState<Filter>("all");
   const visible = todos?.filter(FILTERS[filter]);

   return (
      <>
         <PageHeader
            title={t("nav.todos")}
            subtitle={todos && t("todos.progress", { done: todos.filter(FILTERS.done).length, total: todos.length })}
         />
         <div className="rounded-3xl glass p-6">
            <TodoForm
               submitLabel={t("todos.add")}
               onSubmit={todo => attempt(() => window.api.todos.add(todo))}
            />
         </div>
         <div className="mt-6 mb-4">
            <Segmented
               label={t("todos.filter")}
               value={filter}
               options={FILTER_ORDER.map(value => ({ label: t(`todos.${value}`), value }))}
               onChange={setFilter}
            />
         </div>
         {visible?.length === 0 && (
            <Empty className="rounded-3xl glass">
               <EmptyHeader>
                  <EmptyTitle>{t("todos.empty")}</EmptyTitle>
                  {filter === "all" && <EmptyDescription>{t("todos.emptyHint")}</EmptyDescription>}
               </EmptyHeader>
            </Empty>
         )}
         {!!visible?.length && (
            <ul className="divide-y rounded-3xl glass">
               {visible.map(todo => (
                  <TodoItem
                     key={todo.id}
                     todo={todo}
                  />
               ))}
            </ul>
         )}
      </>
   );
}
