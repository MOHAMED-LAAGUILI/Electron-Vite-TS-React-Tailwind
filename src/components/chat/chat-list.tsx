import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useMatch, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useChats } from "@/hooks/use-chat";
import { attempt } from "@/lib/attempt";
import { cn } from "@/lib/utils";
import type { ChatSummary } from "../../../shared/ipc";

/** The saved chats, for the sidebar. */
export function ChatList() {
   const { t } = useTranslation();
   const chats = useChats();
   if (!chats?.length) return null;
   return (
      <section
         aria-labelledby="recent-chats"
         className="mt-5"
      >
         <h2
            id="recent-chats"
            className="flex h-8 items-center px-2.5 text-xs font-medium text-muted-foreground"
         >
            {t("chat.recents")}
         </h2>
         <ul>
            {chats.map(chat => (
               <ChatRow
                  key={chat.id}
                  chat={chat}
               />
            ))}
         </ul>
      </section>
   );
}

type Mode = "deleting" | "renaming" | "viewing";

function ChatRow({ chat: { id, title } }: { chat: ChatSummary }) {
   const { t } = useTranslation();
   const active = useMatch("/chat/:chatId")?.params.chatId === id;
   const [mode, setMode] = useState<Mode>("viewing");
   // Starts after the menu has closed, because the menu holds the focus until then.
   const next = useRef<Mode>("viewing");

   if (mode === "renaming")
      return (
         <li>
            <RenameField
               title={title}
               onDone={newTitle => {
                  setMode("viewing");
                  if (newTitle && newTitle !== title) void attempt(() => window.api.chat.rename(id, newTitle));
               }}
            />
         </li>
      );

   return (
      <li className={cn("group/chat relative animate-page-in rounded-xl transition-colors", active ? "bg-muted" : "hover:bg-muted/60")}>
         <NavLink
            to={`/chat/${id}`}
            title={title}
            className="flex h-8 items-center rounded-xl ps-2.5 pe-9 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
         >
            <span className="truncate">{title}</span>
         </NavLink>
         <DropdownMenu>
            <DropdownMenuTrigger asChild>
               <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("chat.options", { title })}
                  className="absolute end-1 top-1 opacity-0 transition-opacity duration-150 group-hover/chat:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100"
               >
                  <Ellipsis aria-hidden />
               </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
               align="end"
               onCloseAutoFocus={event => {
                  if (next.current === "viewing") return;
                  event.preventDefault();
                  setMode(next.current);
                  next.current = "viewing";
               }}
            >
               <DropdownMenuItem
                  onSelect={() => {
                     next.current = "renaming";
                  }}
               >
                  <Pencil aria-hidden />
                  {t("chat.rename")}
               </DropdownMenuItem>
               <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => {
                     next.current = "deleting";
                  }}
               >
                  <Trash2 aria-hidden />
                  {t("chat.delete")}
               </DropdownMenuItem>
            </DropdownMenuContent>
         </DropdownMenu>
         {mode === "deleting" && (
            <DeleteDialog
               active={active}
               id={id}
               title={title}
               onClose={() => setMode("viewing")}
            />
         )}
      </li>
   );
}

/** Enter or leaving the field saves, Escape does not. */
function RenameField({ onDone, title }: { onDone: (title?: string) => void; title: string }) {
   const { t } = useTranslation();
   const cancelled = useRef(false);
   return (
      <input
         // biome-ignore lint/a11y/noAutofocus: the user has just asked to edit it
         autoFocus
         aria-label={t("chat.rename")}
         defaultValue={title}
         maxLength={200}
         className="h-8 w-full rounded-xl border border-ring bg-popover px-2.5 text-sm outline-none"
         onFocus={event => event.currentTarget.select()}
         onBlur={event => onDone(cancelled.current ? undefined : event.currentTarget.value.trim())}
         onKeyDown={event => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape") cancelled.current = true;
            if (event.key === "Escape" || event.key === "Enter") event.currentTarget.blur();
         }}
      />
   );
}

function DeleteDialog({ active, id, onClose, title }: { active: boolean; id: string; onClose: () => void; title: string }) {
   const { t } = useTranslation();
   const navigate = useNavigate();
   const remove = () =>
      attempt(async () => {
         await window.api.chat.remove(id);
         if (active) await navigate("/chat");
      });
   return (
      <Dialog
         open
         onOpenChange={onClose}
      >
         <DialogContent showCloseButton={false}>
            <DialogHeader>
               <DialogTitle>{t("chat.deleteTitle")}</DialogTitle>
               <DialogDescription>{t("chat.deleteHint", { title })}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
               <Button
                  variant="outline"
                  onClick={onClose}
               >
                  {t("common.cancel")}
               </Button>
               <Button
                  variant="destructive"
                  onClick={remove}
               >
                  {t("chat.delete")}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
