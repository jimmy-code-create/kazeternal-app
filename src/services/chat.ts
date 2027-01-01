import { supabase } from '../lib/supabase';
import { visibleMessages } from '../lib/chatHelpers';
import type {
  Conversation, ConversationMember, ConversationMemberWithProfile, ConversationPin, ConversationSummary,
  Message, MessageReaction, Poll, PollOption, PollVote, Profile,
} from '../types';

export interface ChatRoomData {
  conversation: Conversation;
  members: ConversationMemberWithProfile[];
  messages: Message[];
  reactions: MessageReaction[];
  pins: ConversationPin[];
  polls: Poll[];
  pollOptions: PollOption[];
  pollVotes: PollVote[];
}

export async function fetchConversationSummaries(userId: string): Promise<ConversationSummary[]> {
  const { data: myMemberships, error: mErr } = await supabase
    .from('conversation_members').select('*').eq('user_id', userId);
  if (mErr) throw mErr;
  const memberships = (myMemberships ?? []) as ConversationMember[];
  if (memberships.length === 0) return [];
  const ids = memberships.map((m) => m.conversation_id);

  const [{ data: convData, error: cErr }, { data: memberData, error: cmErr }, { data: hiddenData, error: hiddenErr }] = await Promise.all([
    supabase.from('conversations').select('*').in('id', ids).order('updated_at', { ascending: false }),
    supabase.from('conversation_members').select('*, profile:profiles(*)').in('conversation_id', ids),
    supabase.from('message_deletions').select('message_id').eq('user_id', userId),
  ]);
  if (cErr) throw cErr;
  if (cmErr) throw cmErr;
  if (hiddenErr) throw hiddenErr;
  const hiddenIds = new Set((hiddenData ?? []).map((row) => String(row.message_id)));
  const hiddenList = Array.from(hiddenIds);
  const conversations = (convData ?? []) as Conversation[];
  const members = (memberData ?? []) as unknown as ConversationMemberWithProfile[];
  const memberByConv = new Map<string, ConversationMemberWithProfile[]>();
  for (const m of members) {
    const arr = memberByConv.get(m.conversation_id) ?? [];
    arr.push(m);
    memberByConv.set(m.conversation_id, arr);
  }
  const myByConv = new Map(memberships.map((m) => [m.conversation_id, m]));

  const summaries = await Promise.all(conversations.map(async (conv) => {
    const myMembership = myByConv.get(conv.id) as ConversationMember;
    const convMembers = memberByConv.get(conv.id) ?? [];
    let lastQuery = supabase.from('messages').select('*').eq('conversation_id', conv.id);
    let unreadQuery = supabase.from('messages').select('id', { count: 'exact', head: true })
      .eq('conversation_id', conv.id).neq('sender_id', userId).is('deleted_at', null).gt('created_at', myMembership.last_read_at);
    if (hiddenList.length > 0) {
      const notIn = `(${hiddenList.join(',')})`;
      lastQuery = lastQuery.not('id', 'in', notIn);
      unreadQuery = unreadQuery.not('id', 'in', notIn);
    }
    const [{ data: lastData }, { count }] = await Promise.all([
      lastQuery.order('created_at', { ascending: false }).limit(1),
      unreadQuery,
    ]);
    const lastMessage = ((lastData ?? [])[0] as Message | undefined) ?? null;
    const otherMember = conv.kind === 'direct' ? convMembers.find((m) => m.user_id !== userId) : undefined;
    const other = otherMember?.profile ?? null;
    const titleResolved = conv.kind === 'group'
      ? (conv.title || 'Circle')
      : (other?.display_name || 'Direct chat');
    const archived = myMembership.archived;
    return {
      ...conv,
      members: convMembers,
      myMembership,
      lastMessage,
      unread: archived ? 0 : (count ?? 0),
      other,
      titleResolved,
    } satisfies ConversationSummary;
  }));
  return summaries.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
}

export async function fetchChatRoom(conversationId: string, userId: string): Promise<ChatRoomData> {
  const { data: conv, error: cErr } = await supabase.from('conversations').select('*').eq('id', conversationId).maybeSingle();
  if (cErr) throw cErr;
  if (!conv) throw new Error('Conversation not found');

  const [{ data: members, error: mErr }, { data: msgData, error: msgErr }, { data: pins }, { data: polls }, { data: hiddenData, error: hiddenErr }] = await Promise.all([
    supabase.from('conversation_members').select('*, profile:profiles(*)').eq('conversation_id', conversationId),
    supabase.from('messages').select('*').eq('conversation_id', conversationId).order('created_at', { ascending: false }).limit(200),
    supabase.from('conversation_pins').select('*').eq('conversation_id', conversationId).order('created_at', { ascending: false }),
    supabase.from('polls').select('*').eq('conversation_id', conversationId).order('created_at', { ascending: true }),
    supabase.from('message_deletions').select('message_id').eq('user_id', userId),
  ]);
  if (mErr) throw mErr;
  if (msgErr) throw msgErr;
  if (hiddenErr) throw hiddenErr;
  const hiddenIds = new Set((hiddenData ?? []).map((row) => String(row.message_id)));
  const messages = visibleMessages(((msgData ?? []) as Message[]).slice().reverse(), hiddenIds);
  const messageIds = messages.map((m) => m.id);
  const pollIds = ((polls ?? []) as Poll[]).map((p) => p.id);
  let reactions: MessageReaction[] = [];
  let pollOptions: PollOption[] = [];
  let pollVotes: PollVote[] = [];
  if (messageIds.length > 0) {
    const { data } = await supabase.from('message_reactions').select('*').in('message_id', messageIds);
    reactions = (data ?? []) as MessageReaction[];
  }
  if (pollIds.length > 0) {
    const [o, v] = await Promise.all([
      supabase.from('poll_options').select('*').in('poll_id', pollIds).order('position', { ascending: true }),
      supabase.from('poll_votes').select('*').in('poll_id', pollIds),
    ]);
    pollOptions = (o.data ?? []) as PollOption[];
    pollVotes = (v.data ?? []) as PollVote[];
  }
  // Ensure the current user's membership exists
  const memberList = (members ?? []) as unknown as ConversationMemberWithProfile[];
  if (!memberList.some((m) => m.user_id === userId)) throw new Error('You are not a member of this conversation');
  return {
    conversation: conv as Conversation,
    members: memberList,
    messages,
    reactions,
    pins: ((pins ?? []) as ConversationPin[]).filter((pin) => !hiddenIds.has(pin.message_id)),
    polls: (polls ?? []) as Poll[],
    pollOptions,
    pollVotes,
  };
}

export async function markConversationRead(conversationId: string, userId: string, showReceipt = true): Promise<void> {
  const now = new Date().toISOString();
  const patch: Record<string, string> = { last_read_at: now };
  if (showReceipt) patch.receipt_at = now;
  await supabase.from('conversation_members').update(patch).eq('conversation_id', conversationId).eq('user_id', userId);
}

export async function saveDraft(conversationId: string, userId: string, draft: string): Promise<void> {
  await supabase.from('conversation_members').update({ draft }).eq('conversation_id', conversationId).eq('user_id', userId);
}

export async function sendMessageRecord(input: {
  conversation_id: string; sender_id: string; kind?: Message['kind']; body?: string;
  attachment_url?: string | null; metadata?: Record<string, unknown>; reply_to_id?: string | null;
}): Promise<Message> {
  const { data, error } = await supabase.from('messages').insert({
    conversation_id: input.conversation_id,
    sender_id: input.sender_id,
    kind: input.kind ?? 'text',
    body: input.body ?? '',
    attachment_url: input.attachment_url ?? null,
    metadata: input.metadata ?? {},
    reply_to_id: input.reply_to_id ?? null,
  }).select('*').single();
  if (error) throw error;
  return data as Message;
}

export async function updateMessageBody(messageId: string, body: string): Promise<Message> {
  const { data, error } = await supabase.from('messages').update({ body, edited_at: new Date().toISOString() }).eq('id', messageId).select('*').single();
  if (error) throw error;
  return data as Message;
}

export async function softDeleteMessage(messageId: string): Promise<void> {
  const { error } = await supabase.from('messages').update({ deleted_at: new Date().toISOString(), body: '', attachment_url: null, metadata: {} }).eq('id', messageId);
  if (error) throw error;
}

export async function deleteMessageForMe(messageId: string, userId: string): Promise<void> {
  const { error } = await supabase.from('message_deletions').insert({ message_id: messageId, user_id: userId });
  if (error && error.code !== '23505') throw error;
}

export async function toggleReaction(messageId: string, userId: string, emoji: string, has: boolean): Promise<void> {
  if (has) {
    const { error } = await supabase.from('message_reactions').delete().match({ message_id: messageId, user_id: userId, emoji });
    if (error) throw error;
  } else {
    const { error } = await supabase.from('message_reactions').insert({ message_id: messageId, user_id: userId, emoji });
    if (error) throw error;
  }
}

export async function pinMessage(conversationId: string, messageId: string, userId: string): Promise<void> {
  const { error } = await supabase.from('conversation_pins').insert({ conversation_id: conversationId, message_id: messageId, pinned_by: userId });
  if (error && error.code !== '23505') throw error;
}

export async function unpinMessage(conversationId: string, messageId: string): Promise<void> {
  const { error } = await supabase.from('conversation_pins').delete().match({ conversation_id: conversationId, message_id: messageId });
  if (error) throw error;
}

export async function searchProfiles(query: string, excludeId: string): Promise<Profile[]> {
  const q = query.trim().replace(/^@/, '').toLowerCase();
  if (!q) return [];
  const { data, error } = await supabase.from('profiles').select('*')
    .or(`username.ilike.%${q}%,display_name.ilike.%${q}%`)
    .neq('id', excludeId).limit(20);
  if (error) throw error;
  return (data ?? []) as Profile[];
}

export async function getFriendIds(userId: string): Promise<string[]> {
  const { data, error } = await supabase.from('friendships').select('user_id, friend_id')
    .or(`user_id.eq.${userId},friend_id.eq.${userId}`);
  if (error) throw error;
  return ((data ?? []) as { user_id: string; friend_id: string }[]).map((f) => (f.user_id === userId ? f.friend_id : f.user_id));
}

export async function fetchProfilesByIds(ids: string[]): Promise<Profile[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase.from('profiles').select('*').in('id', ids);
  if (error) throw error;
  return (data ?? []) as Profile[];
}
