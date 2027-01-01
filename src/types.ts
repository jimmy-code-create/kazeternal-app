export type ThemeMode = 'dark' | 'light' | 'system';
export type ConversationKind = 'direct' | 'group';
export type MessageKind = 'text' | 'image' | 'video' | 'voice' | 'file' | 'sticker' | 'gif' | 'system' | 'poll';

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  status_text: string;
  avatar_url: string | null;
  anniversary_date?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface UserSettings {
  user_id: string;
  language: string;
  theme: ThemeMode;
  online_visibility: 'everyone' | 'friends' | 'nobody';
  read_receipts: boolean;
  profile_visibility: 'everyone' | 'friends';
  allow_message_requests: boolean;
  quiet_hours_enabled: boolean;
  quiet_start: string;
  quiet_end: string;
  break_reminders: boolean;
  break_interval_minutes: number;
  reduced_distraction: boolean;
  notification_summary: boolean;
  notify_messages: boolean;
  notify_friend_requests: boolean;
  notify_games: boolean;
}

export interface Conversation {
  id: string;
  kind: ConversationKind;
  title: string | null;
  description: string | null;
  avatar_url: string | null;
  announcement?: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ConversationMember {
  conversation_id: string;
  user_id: string;
  role: 'owner' | 'admin' | 'member';
  muted: boolean;
  archived: boolean;
  last_read_at: string;
  receipt_at?: string;
  draft: string;
  joined_at: string;
}

export interface ConversationMemberWithProfile extends ConversationMember {
  profile: Profile;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  kind: MessageKind;
  body: string;
  attachment_url: string | null;
  metadata: Record<string, unknown>;
  reply_to_id: string | null;
  edited_at: string | null;
  deleted_at: string | null;
  created_at: string;
}

export interface MessageReaction {
  message_id: string;
  user_id: string;
  emoji: string;
  created_at: string;
}

export interface ConversationPin {
  conversation_id: string;
  message_id: string;
  pinned_by: string;
  created_at: string;
}

export interface Poll {
  id: string;
  conversation_id: string;
  message_id: string;
  question: string;
  created_by: string;
  created_at: string;
}

export interface PollOption {
  id: string;
  poll_id: string;
  label: string;
  position: number;
}

export interface PollVote {
  poll_id: string;
  option_id: string;
  user_id: string;
  created_at: string;
}

export interface FriendRequest {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  created_at: string;
  responded_at: string | null;
}

export interface Notification {
  id: string;
  user_id: string;
  kind: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}

export interface Presence {
  user_id: string;
  is_online: boolean;
  last_seen_at: string;
}

export interface ConversationSummary extends Conversation {
  members: ConversationMemberWithProfile[];
  myMembership: ConversationMember;
  lastMessage: Message | null;
  unread: number;
  other: Profile | null;
  titleResolved: string;
}

export interface GameRoom {
  id: string;
  code: string;
  game_key: string;
  host_id: string;
  status: 'waiting' | 'playing' | 'finished';
  state: Record<string, unknown>;
  max_players: number;
  created_at: string;
  updated_at: string;
  started_at: string | null;
  finished_at: string | null;
}

export interface GamePlayer {
  room_id: string;
  user_id: string;
  score: number;
  ready: boolean;
  joined_at: string;
  profile?: Profile;
}

export interface TriviaQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
}

export interface ContentItem {
  id: string;
  en: string;
  zh: string;
}

export interface ChoiceItem {
  id: string;
  enA: string;
  enB: string;
  zhA: string;
  zhB: string;
}

export interface RiddleItem {
  id: string;
  en: string;
  zh: string;
  enAnswer: string;
  zhAnswer: string;
}

export interface TriviaItem {
  id: string;
  category: string;
  en: string;
  zh: string;
  optionsEn: string[];
  optionsZh: string[];
  answer: number;
}
