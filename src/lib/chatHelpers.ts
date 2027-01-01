import type { Message } from '../types';

/** Only the sender can delete a message for everyone. */
export function canDeleteForEveryone(message: Pick<Message, 'sender_id' | 'deleted_at'>, userId: string | null | undefined): boolean {
  return Boolean(userId && message.sender_id === userId && !message.deleted_at);
}

/** Text placed on the clipboard by the message Copy action. */
export function copyTextForMessage(message: Pick<Message, 'kind' | 'body' | 'attachment_url' | 'deleted_at'>): string {
  if (message.deleted_at) return '';
  if (message.body.trim()) return message.body;
  if (message.attachment_url) return message.attachment_url;
  return '';
}

/** Remove messages the user chose to hide for themselves. */
export function visibleMessages<T extends { id: string }>(messages: T[], hiddenIds: Set<string>): T[] {
  if (hiddenIds.size === 0) return messages;
  return messages.filter((m) => !hiddenIds.has(m.id));
}
