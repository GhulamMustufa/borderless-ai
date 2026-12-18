/**
 * Chat cost guard (PR 13): only the last 10 messages are sent to the AI
 * model. Older messages stay saved in the database and visible in the
 * chat, they are just not re-sent (and re-billed) on every message.
 */
export const CHAT_HISTORY_LIMIT = 10;

export function capChatHistory<T>(messages: T[], limit: number = CHAT_HISTORY_LIMIT): T[] {
  if (messages.length <= limit) return messages;
  return messages.slice(messages.length - limit);
}
