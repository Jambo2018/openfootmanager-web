import { httpRequest } from "../api/httpClient";
import type { GameStateData, MessageData } from "../store/gameStore";

export async function fetchMessages(): Promise<MessageData[]> {
  return httpRequest<MessageData[]>("/api/v1/messages");
}

export interface ResolveMessageActionResult {
  game: GameStateData;
  effect: string | null;
  effect_i18n_key?: string | null;
  effect_i18n_params?: Record<string, string | number> | null;
}

// Inbox-only mutations return just the updated message list (not the whole
// game), so the UI patches its message slice instead of round-tripping the
// entire world on every read/delete.
export async function markMessageRead(
  messageId: string,
): Promise<MessageData[]> {
  return httpRequest<MessageData[]>(
    `/api/v1/messages/${encodeURIComponent(messageId)}/read`,
    { method: "PATCH" },
  );
}

export async function resolveMessageAction(
  messageId: string,
  actionId: string,
  optionId?: string | null,
): Promise<ResolveMessageActionResult> {
  return httpRequest<ResolveMessageActionResult>(
      `/api/v1/messages/${encodeURIComponent(messageId)}/actions/${encodeURIComponent(actionId)}/resolve`,
      {
        method: "POST",
        body: JSON.stringify({ optionId: optionId ?? null }),
      },
    );
}

export async function markAllMessagesRead(): Promise<MessageData[]> {
  return httpRequest<MessageData[]>("/api/v1/messages/read-all", {
    method: "POST",
  });
}

export async function clearOldMessages(): Promise<MessageData[]> {
  return httpRequest<MessageData[]>("/api/v1/messages/clear-old", {
    method: "POST",
  });
}

export async function deleteMessage(
  messageId: string,
): Promise<MessageData[]> {
  return httpRequest<MessageData[]>(
    `/api/v1/messages/${encodeURIComponent(messageId)}`,
    { method: "DELETE" },
  );
}

export async function deleteMessages(
  messageIds: string[],
): Promise<MessageData[]> {
  return httpRequest<MessageData[]>("/api/v1/messages/delete", {
    method: "POST",
    body: JSON.stringify({ messageIds }),
  });
}
