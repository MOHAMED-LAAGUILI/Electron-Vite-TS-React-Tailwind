/**
 * Runtime schemas for everything that crosses the IPC boundary or is read from disk.
 * The renderer must import types only from this file, so that zod stays out of its bundle.
 */
import { z } from "zod";
import { isChatUrl, PROVIDER_IDS } from "./chat";
import { LANGUAGES } from "./i18n";

export const THEMES = ["system", "light", "dark"] as const;
/** The colors themselves are in src/index.css. */
const PRIMARY_COLORS = ["clay", "blue", "green", "plum", "rose", "graphite"] as const;

const id = z.string().min(1).max(100);
const title = z.string().trim().min(1).max(200);
const description = z.string().trim().max(2000);

export const todoSchema = z.object({
   completed: z.boolean(),
   createdAt: z.string(),
   description: z.string().optional(),
   id,
   title: z.string(),
   updatedAt: z.string(),
});
export const todoIdSchema = id;
export const newTodoSchema = z.object({ description: description.optional(), title });
export const todoPatchSchema = z.object({ completed: z.boolean(), description, title }).partial();

export const userSchema = z.object({
   email: z.email().max(254),
   name: z.string().trim().min(1).max(100),
});

export const settingsPatchSchema = z
   .object({
      activityBar: z.boolean(),
      language: z.enum(LANGUAGES),
      launchAtLogin: z.boolean(),
      primaryColor: z.enum(PRIMARY_COLORS),
      sidebarCollapsed: z.boolean(),
      theme: z.enum(THEMES),
   })
   .partial();

export const chatIdSchema = id;
export const chatTitleSchema = title;
export const chatInputSchema = z.object({ chatId: id.optional(), content: z.string().trim().min(1).max(100_000) });

const chatFailureSchema = z.enum(["busy", "noModels", "other", "unauthorized", "unreachable"]);
const chatMessageSchema = z.object({
   content: z.string(),
   /** Why an answer is missing or incomplete. */
   failure: chatFailureSchema.optional(),
   id,
   role: z.enum(["assistant", "user"]),
});
export const storedChatSchema = z.object({
   id,
   messages: z.array(chatMessageSchema),
   title: z.string(),
   updatedAt: z.string(),
});

export const providerIdSchema = z.enum(PROVIDER_IDS);
export const chatUrlSchema = z.string().trim().max(500).refine(isChatUrl);
/** Without a key, the stored one is kept. The address counts only for providers whose address can be changed. */
export const connectInputSchema = z.object({
   key: z.string().trim().min(1).max(500).optional(),
   provider: providerIdSchema,
   url: chatUrlSchema.optional(),
});
export const chatModelSchema = z.object({ model: z.string().min(1).max(200), provider: providerIdSchema });

export type Theme = (typeof THEMES)[number];
export type PrimaryColor = (typeof PRIMARY_COLORS)[number];
export type Todo = z.infer<typeof todoSchema>;
export type NewTodo = z.infer<typeof newTodoSchema>;
export type TodoPatch = z.infer<typeof todoPatchSchema>;
export type ChatInput = z.infer<typeof chatInputSchema>;
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type StoredChat = z.infer<typeof storedChatSchema>;
export type ChatFailure = z.infer<typeof chatFailureSchema>;
export type ConnectInput = z.infer<typeof connectInputSchema>;
export type ChatModel = z.infer<typeof chatModelSchema>;
export type User = z.infer<typeof userSchema>;
export type SettingsPatch = z.infer<typeof settingsPatchSchema>;
export type Settings = Required<SettingsPatch>;
