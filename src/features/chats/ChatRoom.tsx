import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Archive, ArchiveRestore, BarChart3, BellOff, BellRing, Camera as CameraIcon, Check, CheckCheck, ChevronDown, Clapperboard, Copy, Download,
  FileText, Film, Flag, Image as ImageIcon, Info, Megaphone, MessageCircle, Mic, MoreHorizontal, Paperclip, Pencil,
  Pin, Plus, Reply, Search, Send, Settings, Smile, Sparkles, Sticker, Trash2, Users, X,
} from 'lucide-react';
import { Camera as CapacitorCamera, CameraResultType, CameraSource } from '@capacitor/camera';
import {
  Avatar, Badge, Button, ConfirmDialog, EmptyState, ErrorState, IconButton, Input, Lightbox, Modal, PageLoader, Spinner,
} from '../../components/ui';
import CircleSettingsModal, { PinListModal, PollModal } from './ChatModals';
import { ReportModal } from '../moderation/ReportModal';
import { isNative, supabase, uniqueChannel } from '../../lib/supabase';
import { useAuthStore } from '../../stores/auth';
import { usePresenceMap } from '../../hooks/useChat';
import { useT, LANGUAGES } from '../../i18n';
import { toast } from '../../stores/ui';
import {
  clockTime, cn, copyToClipboard, dayLabel, getErrorMessage, isOnline,
} from '../../lib/utils';
import { formatBytes, uploadMedia } from '../../lib/upload';
import { imageBox, prepareImage } from '../../lib/image';
import { canDeleteForEveryone, copyTextForMessage } from '../../lib/chatHelpers';
import {
  deleteMessageForMe, fetchChatRoom, markConversationRead, pinMessage, saveDraft, searchProfiles, sendMessageRecord, softDeleteMessage,
  toggleReaction, unpinMessage, updateMessageBody, type ChatRoomData,
} from '../../services/chat';
import type { ConversationMember, ConversationSummary, Message, MessageReaction, Poll, PollOption } from '../../types';

const REACTION_SET = ['❤️', '😂', '🥹', '👍', '✨', '🔥'];
const EMOJIS = ['😀', '😂', '🥹', '😊', '😍', '😘', '🤗', '🤔', '😅', '😭', '😴', '🥳', '😎', '🫶', '👏', '🙏', '💪', '✨', '🌙', '🌊', '🍃', '🌸', '☕', '🍜', '🎵', '❤️', '💜', '🔥', '🎉', '🌧️', '☀️', '🌷', '🫧', '🐱', '🐶', '📚', '✈️', '🏡', '💌', '⭐'];
const STICKERS = [
  { e: '🫶', en: 'Holding you close', zh: '抱抱你' }, { e: '🥹', en: 'Touched', zh: '好感动' },
  { e: '🌙', en: 'Good night', zh: '晚安' }, { e: '🌬️', en: 'A little breeze', zh: '送一阵风' },
  { e: '☕', en: 'Coffee soon?', zh: '一起喝咖啡？' }, { e: '🍜', en: 'Eat well', zh: '好好吃饭' },
  { e: '🎉', en: 'Celebrate you', zh: '为你庆祝' }, { e: '💌', en: 'Thinking of you', zh: '想你了' },
  { e: '🌷', en: 'For you', zh: '送你的' }, { e: '🐱', en: 'Soft landing', zh: '猫猫落地' },
  { e: '✨', en: 'You shine', zh: '你在发光' }, { e: '🫧', en: 'Breathe', zh: '慢慢呼吸' },
];
const GIFS = [
  { key: 'wind', en: 'A passing breeze', zh: '一阵微风' }, { key: 'heart', en: 'A warm heart', zh: '一颗暖心' },
  { key: 'moon', en: 'Moonlight', zh: '月光' }, { key: 'star', en: 'Little star', zh: '小星星' },
  { key: 'rain', en: 'Soft rain', zh: '温柔的雨' }, { key: 'bloom', en: 'A flower blooms', zh: '一朵花开' },
];

type Panel = 'emoji' | 'sticker' | 'gif' | null;

function snippetFor(m: Message, t: (k: string, v?: Record<string, string | number>) => string): string {
  if (m.deleted_at) return t('chats.deleted');
  if (m.kind === 'text') return m.body.slice(0, 80);
  if (m.kind === 'poll') return `📊 ${m.body.slice(0, 80)}`;
  if (m.kind === 'voice') return `🎙️ ${t('chats.voice')}`;
  if (m.kind === 'image') return `📷 ${t('chats.photo')}`;
  if (m.kind === 'video') return `🎬 ${t('chats.video')}`;
  if (m.kind === 'gif') return `✨ ${t('chats.gif')}`;
  if (m.kind === 'sticker') return `${m.body} ${t('chats.sticker')}`;
  return `📎 ${typeof m.metadata?.name === 'string' ? m.metadata.name : t('chats.file')}`;
}

async function functionError(error: unknown): Promise<string> {
  const ctx = (error as { context?: Response } | null)?.context;
  if (ctx && typeof ctx.json === 'function') {
    try { const body = await ctx.json(); if (body?.error) return String(body.error); } catch { /* ignore */ }
  }
  return getErrorMessage(error);
}

function formatRec(sec: number): string {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

function ChatImage({ src, alt, width, height, onOpen }: {
  src: string; alt: string; width: number; height: number; onOpen: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setLoaded(false); }, [src]);
  const box = imageBox(width, height);
  return (
    <button
      type="button"
      className={cn('media-button', loaded && 'is-loaded')}
      style={{ width: box.width, maxWidth: '100%', aspectRatio: box.aspectRatio }}
      aria-label={alt}
      onClick={(e) => { e.stopPropagation(); onOpen(); }}
    >
      {!loaded && <span className="media-placeholder" aria-hidden="true" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        onDragStart={(e) => e.preventDefault()}
      />
    </button>
  );
}

export function ChatRoomPage() {
  const { id } = useParams();
  if (!id) return null;
  return <ChatRoom key={id} conversationId={id} />;
}

function ChatRoom({ conversationId }: { conversationId: string }) {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user, profile, settings } = useAuthStore();
  const uid = user?.id as string;
  const showReceipt = settings?.read_receipts ?? true;
  const langNative = LANGUAGES.find((l) => l.code === lang)?.native || lang;

  const roomQuery = useQuery({
    queryKey: ['chat', conversationId, uid],
    queryFn: () => fetchChatRoom(conversationId, uid),
    enabled: Boolean(conversationId && uid),
    staleTime: Infinity,
    retry: 1,
  });

  const [room, setRoom] = useState<ChatRoomData | null>(null);
  useEffect(() => { if (roomQuery.data) setRoom(roomQuery.data); }, [roomQuery.data]);

  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [editing, setEditing] = useState<Message | null>(null);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sendError, setSendError] = useState('');
  const [panel, setPanel] = useState<Panel>(null);
  const [attachOpen, setAttachOpen] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<string, string>>({});
  const [menuMsg, setMenuMsg] = useState<Message | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Message | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [circleOpen, setCircleOpen] = useState(false);
  const [pollOpen, setPollOpen] = useState(false);
  const [reportMsg, setReportMsg] = useState<Message | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; width?: number; height?: number; alt?: string } | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [translations, setTranslations] = useState<Record<string, { text: string; target: string; same?: boolean }>>({});
  const [showOriginal, setShowOriginal] = useState<Record<string, boolean>>({});
  const [translating, setTranslating] = useState<Record<string, boolean>>({});
  const [recording, setRecording] = useState(false);
  const [recSecs, setRecSecs] = useState(0);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [voting, setVoting] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nearBottomRef = useRef(true);
  const lastMsgIdRef = useRef<string | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const typingTimers = useRef<Record<string, number>>({});
  const lastTypingSent = useRef(0);
  const draftLoaded = useRef(false);
  const imageInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const pressTimer = useRef<number | null>(null);
  const pressStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recorderCancelled = useRef(false);
  const recTimerRef = useRef<number | undefined>(undefined);
  const recStartRef = useRef(0);

  const conv = room?.conversation;
  const members = room?.members ?? [];
  const myMembership = members.find((m) => m.user_id === uid);
  const others = members.filter((m) => m.user_id !== uid);
  const isGroup = conv?.kind === 'group';
  const directOther = !isGroup ? others[0]?.profile ?? null : null;
  const presenceIds = useMemo(() => (directOther ? [directOther.id] : []), [directOther]);
  const { data: presence } = usePresenceMap(presenceIds, presenceIds.length > 0);
  const directOnline = directOther ? isOnline(presence?.[directOther.id]) : false;
  const typingList = Object.entries(typingUsers).filter(([id]) => id !== uid).map(([, name]) => name);
  const messages = room?.messages ?? [];
  const pinnedMessages = (room?.pins ?? []).map((p) => messages.find((m) => m.id === p.message_id)).filter((m): m is Message => Boolean(m));

  const markRead = useCallback(async () => {
    if (!conversationId || !uid) return;
    const now = new Date().toISOString();
    try {
      await markConversationRead(conversationId, uid, showReceipt);
      setRoom((prev) => prev ? {
        ...prev,
        members: prev.members.map((m) => m.user_id === uid ? { ...m, last_read_at: now, receipt_at: showReceipt ? now : m.receipt_at } : m),
      } : prev);
      qc.setQueryData<ConversationSummary[]>(['conversations', uid], (list) => list?.map((c) => (
        c.id === conversationId ? {
          ...c,
          unread: 0,
          myMembership: { ...c.myMembership, last_read_at: now, ...(showReceipt ? { receipt_at: now } : {}) },
        } : c
      )));
      void qc.invalidateQueries({ queryKey: ['conversations', uid] });
    } catch { /* offline: read marker will catch up next time */ }
  }, [conversationId, uid, showReceipt, qc]);

  // Initial read marker + read on visibility
  useEffect(() => {
    if (!room || !myMembership) return;
    if (document.visibilityState === 'visible') void markRead();
    const onVis = () => { if (document.visibilityState === 'visible') void markRead(); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.conversation.id, markRead]);

  // Realtime channel
  useEffect(() => {
    if (!conversationId || !uid) return;
    const channel = uniqueChannel(`chat-room-${conversationId}`, { config: { broadcast: { self: false } } })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const m = payload.new as Message;
          setRoom((prev) => {
            if (!prev) return prev;
            if (prev.messages.some((x) => x.id === m.id)) return prev;
            return { ...prev, messages: [...prev.messages, m].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()), conversation: { ...prev.conversation, updated_at: m.created_at } };
          });
          if (m.sender_id !== uid && document.visibilityState === 'visible') void markRead();
        } else if (payload.eventType === 'UPDATE') {
          const m = payload.new as Message;
          setRoom((prev) => prev ? { ...prev, messages: prev.messages.map((x) => (x.id === m.id ? m : x)) } : prev);
        } else if (payload.eventType === 'DELETE') {
          const old = payload.old as Partial<Message>;
          if (old.id) setRoom((prev) => prev ? { ...prev, messages: prev.messages.filter((x) => x.id !== old.id) } : prev);
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'message_reactions' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const r = payload.new as MessageReaction;
          setRoom((prev) => {
            if (!prev || !prev.messages.some((m) => m.id === r.message_id)) return prev;
            if (prev.reactions.some((x) => x.message_id === r.message_id && x.user_id === r.user_id && x.emoji === r.emoji)) return prev;
            return { ...prev, reactions: [...prev.reactions, r] };
          });
        } else if (payload.eventType === 'DELETE') {
          const r = payload.old as MessageReaction;
          if (r.message_id) setRoom((prev) => prev ? { ...prev, reactions: prev.reactions.filter((x) => !(x.message_id === r.message_id && x.user_id === r.user_id && x.emoji === r.emoji)) } : prev);
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversation_pins', filter: `conversation_id=eq.${conversationId}` }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const p = payload.new as ChatRoomData['pins'][number];
          setRoom((prev) => prev && !prev.pins.some((x) => x.message_id === p.message_id) ? { ...prev, pins: [p, ...prev.pins] } : prev);
        } else if (payload.eventType === 'DELETE') {
          const p = payload.old as Partial<ChatRoomData['pins'][number]>;
          if (p.message_id) setRoom((prev) => prev ? { ...prev, pins: prev.pins.filter((x) => x.message_id !== p.message_id) } : prev);
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversation_members', filter: `conversation_id=eq.${conversationId}` }, (payload) => {
        if (payload.eventType === 'UPDATE') {
          const m = payload.new as ConversationMember;
          setRoom((prev) => prev ? { ...prev, members: prev.members.map((x) => (x.user_id === m.user_id ? { ...x, ...m, profile: x.profile } : x)) } : prev);
        } else if (payload.eventType === 'INSERT') {
          void roomQuery.refetch();
        } else if (payload.eventType === 'DELETE') {
          const old = payload.old as Partial<ConversationMember>;
          if (old.user_id === uid) { navigate('/chats', { replace: true }); return; }
          if (old.user_id) setRoom((prev) => prev ? { ...prev, members: prev.members.filter((x) => x.user_id !== old.user_id) } : prev);
        }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'conversations', filter: `id=eq.${conversationId}` }, (payload) => {
        const c = payload.new as ChatRoomData['conversation'];
        setRoom((prev) => prev ? { ...prev, conversation: { ...prev.conversation, ...c } } : prev);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'polls', filter: `conversation_id=eq.${conversationId}` }, () => { void qc.invalidateQueries({ queryKey: ['chat', conversationId, uid] }); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'poll_options' }, () => { void qc.invalidateQueries({ queryKey: ['chat', conversationId, uid] }); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'poll_votes' }, () => { void qc.invalidateQueries({ queryKey: ['chat', conversationId, uid] }); })
      .on('broadcast', { event: 'typing' }, (msg) => {
        const p = msg.payload as { userId?: string; name?: string; typing?: boolean };
        if (!p.userId || p.userId === uid) return;
        const id = p.userId;
        if (typingTimers.current[id]) window.clearTimeout(typingTimers.current[id]);
        if (p.typing === false) {
          setTypingUsers((prev) => { const n = { ...prev }; delete n[id]; return n; });
          return;
        }
        setTypingUsers((prev) => ({ ...prev, [id]: p.name || 'Someone' }));
        typingTimers.current[id] = window.setTimeout(() => {
          setTypingUsers((prev) => { const n = { ...prev }; delete n[id]; return n; });
        }, 3600);
      })
      .subscribe();
    channelRef.current = channel;
    return () => {
      channelRef.current = null;
      Object.values(typingTimers.current).forEach((timer) => window.clearTimeout(timer));
      typingTimers.current = {};
      void supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, uid, markRead]);

  // Load draft once
  useEffect(() => {
    if (room && myMembership && !draftLoaded.current) {
      draftLoaded.current = true;
      setText(myMembership.draft || '');
    }
  }, [room, myMembership]);

  // Save draft with debounce
  useEffect(() => {
    if (!draftLoaded.current || editing || !uid) return;
    const timer = window.setTimeout(() => {
      const currentDraft = room?.members.find((m) => m.user_id === uid)?.draft || '';
      if (text === currentDraft) return;
      void saveDraft(conversationId, uid, text).catch(() => {});
      setRoom((prev) => prev ? { ...prev, members: prev.members.map((m) => (m.user_id === uid ? { ...m, draft: text } : m)) } : prev);
    }, 800);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, editing, conversationId, uid]);

  // Scroll to newest message without jumping while reading older messages
  useEffect(() => {
    lastMsgIdRef.current = null;
    nearBottomRef.current = true;
  }, [conversationId]);

  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!last || lastMsgIdRef.current === last.id) return;
    const first = lastMsgIdRef.current === null;
    lastMsgIdRef.current = last.id;
    if (first) {
      requestAnimationFrame(() => {
        const el = scrollRef.current;
        if (!el) return;
        el.scrollTop = el.scrollHeight;
        nearBottomRef.current = true;
      });
      return;
    }
    if (last.sender_id === uid || nearBottomRef.current) {
      requestAnimationFrame(() => {
        const el = scrollRef.current;
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      });
    }
  }, [messages, uid]);

  // Stop recorder on unmount
  useEffect(() => () => {
    window.clearInterval(recTimerRef.current);
    recorderCancelled.current = true;
    try { if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop(); } catch { /* ignore */ }
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const broadcastTyping = (typing: boolean) => {
    if (!channelRef.current || !uid) return;
    void channelRef.current.send({ type: 'broadcast', event: 'typing', payload: { userId: uid, name: profile?.display_name || t('common.someone'), typing } }).catch(() => {});
  };

  const onTextChange = (value: string) => {
    setText(value);
    setSendError('');
    if (!editing) {
      const now = Date.now();
      if (now - lastTypingSent.current > 1800) {
        lastTypingSent.current = now;
        broadcastTyping(true);
      }
    }
  };

  const sendContent = async (input: { kind: Message['kind']; body: string; attachment_url?: string | null; metadata?: Record<string, unknown> }): Promise<boolean> => {
    if (!uid) return false;
    setSending(true); setSendError('');
    try {
      const m = await sendMessageRecord({
        conversation_id: conversationId, sender_id: uid, kind: input.kind, body: input.body,
        attachment_url: input.attachment_url ?? null, metadata: input.metadata ?? {}, reply_to_id: replyTo?.id ?? null,
      });
      setRoom((prev) => prev && !prev.messages.some((x) => x.id === m.id)
        ? { ...prev, messages: [...prev.messages, m], conversation: { ...prev.conversation, updated_at: m.created_at } }
        : prev);
      setReplyTo(null);
      broadcastTyping(false);
      return true;
    } catch (err) {
      const msg = getErrorMessage(err, t('errors.message'));
      setSendError(msg);
      toast(t('errors.message'), 'error');
      return false;
    } finally { setSending(false); }
  };

  const submitText = async () => {
    if (sending) return;
    const body = text.trim();
    if (editing) {
      if (!body) return;
      setSending(true); setSendError('');
      try {
        const updated = await updateMessageBody(editing.id, body);
        setRoom((prev) => prev ? { ...prev, messages: prev.messages.map((m) => (m.id === updated.id ? updated : m)) } : prev);
        setEditing(null); setText('');
        toast(t('toast.messageEdited'));
      } catch (err) { setSendError(getErrorMessage(err, t('errors.message'))); toast(t('errors.message'), 'error'); }
      finally { setSending(false); }
      return;
    }
    if (!body) return;
    const ok = await sendContent({ kind: 'text', body });
    if (ok) {
      setText('');
      if (inputRef.current) inputRef.current.style.height = 'auto';
      void saveDraft(conversationId, uid, '').catch(() => {});
      setRoom((prev) => prev ? { ...prev, members: prev.members.map((m) => (m.user_id === uid ? { ...m, draft: '' } : m)) } : prev);
    }
  };

  const sendQuick = async (kind: Message['kind'], body: string, metadata?: Record<string, unknown>) => {
    setPanel(null);
    const ok = await sendContent({ kind, body, metadata: metadata ?? {} });
    if (ok) setText('');
  };

  const uploadPhotoBlob = async (blob: Blob, originalName: string) => {
    if (!uid) return;
    setAttachOpen(false); setUploading(true); setSendError('');
    try {
      const prepared = await prepareImage(blob);
      const ext = prepared.mime === 'image/png' ? 'png' : prepared.mime === 'image/webp' ? 'webp' : 'jpg';
      const filename = `photo-${Date.now()}.${ext}`;
      const url = await uploadMedia(prepared.blob, uid, 'photos', filename);
      const ok = await sendContent({
        kind: 'image', body: '', attachment_url: url,
        metadata: {
          name: filename, originalName, size: prepared.blob.size, mime: prepared.mime,
          width: prepared.width, height: prepared.height,
        },
      });
      if (!ok) setSendError(t('errors.message'));
    } catch (err) {
      const msg = getErrorMessage(err, t('errors.upload'));
      toast(msg, 'error');
      setSendError(msg);
    } finally { setUploading(false); }
  };

  const pickPhotoFile = async (file: File | undefined) => {
    if (!file || !uid) return;
    if (!file.type.startsWith('image/')) { toast(t('chats.photoUnreadable'), 'error'); return; }
    await uploadPhotoBlob(file, file.name);
  };

  const pickNativePhoto = async (source: 'camera' | 'gallery') => {
    if (!uid) return;
    try {
      const photo = await CapacitorCamera.getPhoto({
        source: source === 'camera' ? CameraSource.Camera : CameraSource.Photos,
        resultType: CameraResultType.Uri,
        quality: 90,
        allowEditing: false,
        correctOrientation: true,
      });
      if (!photo.webPath) return;
      const res = await fetch(photo.webPath);
      const blob = await res.blob();
      await uploadPhotoBlob(blob, photo.format ? `photo.${photo.format}` : 'photo.jpg');
    } catch (err) {
      const detail = String((err as Error)?.message || err || '');
      if (/cancel/i.test(detail)) return;
      toast(source === 'camera' ? t('chats.cameraDenied') : getErrorMessage(err, t('errors.upload')), 'error');
    }
  };

  const openCamera = () => {
    setPanel(null); setAttachOpen(false);
    if (isNative) void pickNativePhoto('camera');
    else cameraInput.current?.click();
  };

  const openGallery = () => {
    setPanel(null); setAttachOpen(false);
    if (isNative) void pickNativePhoto('gallery');
    else imageInput.current?.click();
  };

  const pickFile = async (kind: 'video' | 'file', file: File | undefined) => {
    if (!file || !uid) return;
    setAttachOpen(false); setUploading(true); setSendError('');
    try {
      const url = await uploadMedia(file, uid, 'files', file.name);
      const ok = await sendContent({ kind, body: '', attachment_url: url, metadata: { name: file.name, size: file.size, mime: file.type } });
      if (!ok) setSendError(t('errors.message'));
    } catch (err) {
      const msg = getErrorMessage(err, t('errors.upload'));
      toast(msg, 'error');
      setSendError(msg);
    } finally { setUploading(false); }
  };

  /* ---------- Voice notes ---------- */
  const startRecording = async () => {
    if (recording || voiceBusy) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      toast(t('chats.voice') + ' — ' + t('errors.generic'), 'error');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      streamRef.current = stream;
      recorderRef.current = rec;
      chunksRef.current = [];
      recorderCancelled.current = false;
      rec.ondataavailable = (event) => { if (event.data.size > 0) chunksRef.current.push(event.data); };
      rec.onstop = async () => {
        window.clearInterval(recTimerRef.current);
        stream.getTracks().forEach((track) => track.stop());
        const cancelled = recorderCancelled.current;
        const seconds = Math.max(1, Math.round((Date.now() - recStartRef.current) / 1000));
        setRecording(false); setRecSecs(0);
        if (cancelled) return;
        const type = rec.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type });
        if (blob.size === 0) { toast(t('errors.upload'), 'error'); return; }
        setVoiceBusy(true);
        try {
          const ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
          const url = await uploadMedia(blob, uid, 'voice', `voice.${ext}`);
          await sendContent({ kind: 'voice', body: '', attachment_url: url, metadata: { duration: seconds, mime: type } });
        } catch (err) { toast(getErrorMessage(err, t('errors.upload')), 'error'); }
        finally { setVoiceBusy(false); }
      };
      rec.start();
      recStartRef.current = Date.now();
      setRecording(true); setRecSecs(0); setSendError('');
      recTimerRef.current = window.setInterval(() => {
        setRecSecs(Math.floor((Date.now() - recStartRef.current) / 1000));
        if (Date.now() - recStartRef.current > 120000 && rec.state !== 'inactive') rec.stop();
      }, 500);
    } catch {
      toast(t('chats.voice') + ' — ' + t('errors.generic'), 'error');
    }
  };

  const finishRecording = (cancel: boolean) => {
    recorderCancelled.current = cancel;
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') rec.stop();
  };

  /* ---------- Message actions ---------- */
  const reactTo = async (m: Message, emoji: string) => {
    setMenuMsg(null);
    const has = Boolean(room?.reactions.some((r) => r.message_id === m.id && r.user_id === uid && r.emoji === emoji));
    try {
      await toggleReaction(m.id, uid, emoji, has);
      setRoom((prev) => {
        if (!prev) return prev;
        const without = prev.reactions.filter((r) => !(r.message_id === m.id && r.user_id === uid && r.emoji === emoji));
        return { ...prev, reactions: has ? without : [...without, { message_id: m.id, user_id: uid, emoji, created_at: new Date().toISOString() }] };
      });
    } catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
  };

  const doPin = async (m: Message) => {
    setMenuMsg(null);
    try { await pinMessage(conversationId, m.id, uid); toast(t('chats.pin')); }
    catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
  };

  const doUnpin = async (messageId: string) => {
    try { await unpinMessage(conversationId, messageId); setRoom((prev) => prev ? { ...prev, pins: prev.pins.filter((p) => p.message_id !== messageId) } : prev); }
    catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
  };

  const doDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await softDeleteMessage(deleteTarget.id);
      const now = new Date().toISOString();
      setRoom((prev) => prev ? { ...prev, messages: prev.messages.map((m) => (m.id === deleteTarget.id ? { ...m, deleted_at: now, body: '', attachment_url: null, metadata: {} } : m)) } : prev);
      toast(t('toast.messageDeleted'));
      setDeleteTarget(null); setMenuMsg(null);
    } catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
    finally { setDeleting(false); }
  };

  const copyMessage = async (m: Message) => {
    const value = copyTextForMessage(m);
    if (!value) return;
    const ok = await copyToClipboard(value);
    toast(ok ? t('toast.copied') : t('errors.generic'), ok ? 'success' : 'error');
    setMenuMsg(null);
  };

  const beginReply = (m: Message) => {
    setReplyTo(m); setEditing(null); setMenuMsg(null); setPanel(null);
    window.setTimeout(() => inputRef.current?.focus(), 50);
  };

  const deleteForMe = async (m: Message) => {
    setMenuMsg(null);
    try {
      await deleteMessageForMe(m.id, uid);
      setRoom((prev) => prev ? {
        ...prev,
        messages: prev.messages.filter((x) => x.id !== m.id),
        reactions: prev.reactions.filter((r) => r.message_id !== m.id),
        pins: prev.pins.filter((p) => p.message_id !== m.id),
      } : prev);
      if (replyTo?.id === m.id) setReplyTo(null);
      toast(t('toast.messageHidden'));
      void qc.invalidateQueries({ queryKey: ['conversations', uid] });
    } catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
  };

  const clearPress = () => {
    if (pressTimer.current) { window.clearTimeout(pressTimer.current); pressTimer.current = null; }
    pressStart.current = null;
  };

  const startPress = (m: Message, e: ReactPointerEvent<HTMLDivElement>) => {
    if (m.deleted_at) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('button.msg-more, button.reply-preview, .reaction-chip, .reaction-add, audio, video, a')) return;
    clearPress();
    pressStart.current = { x: e.clientX, y: e.clientY };
    pressTimer.current = window.setTimeout(() => {
      pressTimer.current = null;
      pressStart.current = null;
      suppressClick.current = true;
      setMenuMsg(m);
      window.setTimeout(() => { suppressClick.current = false; }, 600);
    }, 480);
  };

  const movePress = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pressStart.current) return;
    if (Math.hypot(e.clientX - pressStart.current.x, e.clientY - pressStart.current.y) > 10) clearPress();
  };

  const bindPress = (m: Message) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => startPress(m, e),
    onPointerMove: movePress,
    onPointerUp: clearPress,
    onPointerCancel: clearPress,
    onPointerLeave: clearPress,
    onContextMenu: (e: ReactMouseEvent<HTMLDivElement>) => {
      if (m.deleted_at) return;
      const target = e.target as HTMLElement;
      if (target.closest('button.msg-more, button.reply-preview, .reaction-chip, .reaction-add, audio, video, a')) return;
      e.preventDefault();
      setMenuMsg(m);
    },
  });

  const startEdit = (m: Message) => {
    setEditing(m); setText(m.body); setReplyTo(null); setMenuMsg(null); setPanel(null);
    window.setTimeout(() => { inputRef.current?.focus(); }, 50);
  };

  const translate = async (m: Message) => {
    setMenuMsg(null);
    setTranslating((prev) => ({ ...prev, [m.id]: true }));
    try {
      const { data, error } = await supabase.functions.invoke('translate', { body: { text: m.body, target: lang } });
      if (error) throw error;
      if (!data?.translation) throw new Error('empty translation');
      setTranslations((prev) => ({ ...prev, [m.id]: { text: String(data.translation), target: lang, same: Boolean(data.sameLanguage) } }));
      setShowOriginal((prev) => ({ ...prev, [m.id]: false }));
    } catch (err) {
      const detail = await functionError(err);
      if (/Failed to send a request|404|not found|Function not found/i.test(detail)) toast(t('chats.translateNotConfigured'), 'error');
      else toast(t('chats.translationUnavailable'), 'error');
    } finally {
      setTranslating((prev) => { const next = { ...prev }; delete next[m.id]; return next; });
    }
  };

  const jumpTo = (messageId: string) => {
    const el = document.getElementById(`msg-${messageId}`);
    if (!el) { toast(t('chats.noResults'), 'info'); return; }
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightId(messageId);
    window.setTimeout(() => setHighlightId(null), 2200);
  };

  const toggleMute = async () => {
    setMenuOpen(false);
    if (!myMembership) return;
    const next = !myMembership.muted;
    try {
      const { error } = await supabase.from('conversation_members').update({ muted: next }).match({ conversation_id: conversationId, user_id: uid });
      if (error) throw error;
      setRoom((prev) => prev ? { ...prev, members: prev.members.map((m) => (m.user_id === uid ? { ...m, muted: next } : m)) } : prev);
      toast(next ? t('chats.muted') : t('chats.unmute'));
    } catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
  };

  const toggleArchive = async () => {
    setMenuOpen(false);
    if (!myMembership) return;
    const next = !myMembership.archived;
    try {
      const { error } = await supabase.from('conversation_members').update({ archived: next }).match({ conversation_id: conversationId, user_id: uid });
      if (error) throw error;
      setRoom((prev) => prev ? { ...prev, members: prev.members.map((m) => (m.user_id === uid ? { ...m, archived: next } : m)) } : prev);
      toast(next ? t('chats.archive') : t('chats.unarchive'));
      if (next) navigate('/chats');
    } catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
  };

  const vote = async (poll: Poll, option: PollOption) => {
    if (voting) return;
    setVoting(poll.id);
    try {
      const { error } = await supabase.rpc('vote_poll', { p_poll: poll.id, p_option: option.id });
      if (error) throw error;
      setRoom((prev) => prev ? {
        ...prev,
        pollVotes: [...prev.pollVotes.filter((v) => !(v.poll_id === poll.id && v.user_id === uid)), { poll_id: poll.id, option_id: option.id, user_id: uid, created_at: new Date().toISOString() }],
      } : prev);
    } catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
    finally { setVoting(null); }
  };

  /* ---------- Derived read state ---------- */
  const tickFor = (m: Message): 'sent' | 'delivered' | 'read' => {
    if (others.length === 0) return 'sent';
    const created = new Date(m.created_at).getTime();
    const allDelivered = others.every((o) => new Date(o.last_read_at).getTime() >= created);
    if (!allDelivered) return 'sent';
    const allRead = others.every((o) => o.receipt_at && new Date(o.receipt_at).getTime() >= created);
    return allRead ? 'read' : 'delivered';
  };

  const otherTypingText = typingList.length > 0
    ? (typingList.length === 1 ? t('chats.typing', { name: typingList[0] }) : t('chats.typingMany'))
    : '';

  if (roomQuery.isLoading && !room) {
    return <div className="chat-shell"><div className="chat-top"><div className="chat-top-inner"><IconButton label={t('common.back')} onClick={() => navigate('/chats')}><X size={20} /></IconButton><span className="strong">{t('chats.title')}</span></div></div><PageLoader label={t('common.loading')} /></div>;
  }
  if (roomQuery.isError || !room || !conv) {
    return (
      <div className="chat-shell">
        <div className="chat-top"><div className="chat-top-inner"><IconButton label={t('common.back')} onClick={() => navigate('/chats')}><X size={20} /></IconButton><span className="strong">{t('chats.title')}</span></div></div>
        <div className="page-narrow" style={{ padding: 20, width: '100%', margin: '0 auto' }}>
          <EmptyState icon={<MessageCircle size={25} />} title={t('chats.title')} body={getErrorMessage(roomQuery.error, t('errors.generic'))} action={<Button onClick={() => navigate('/chats')}>{t('chats.backToList')}</Button>} />
        </div>
      </div>
    );
  }

  const latestPin = pinnedMessages[0] ?? null;
  const searchResults = searchText.trim()
    ? messages.filter((m) => !m.deleted_at && m.body.toLowerCase().includes(searchText.trim().toLowerCase())).slice(-25).reverse()
    : [];

  return (
    <div className="chat-shell">
      <header className="chat-top">
        <div className="chat-top-inner">
          <IconButton label={t('common.back')} onClick={() => navigate('/chats')}><X size={21} /></IconButton>
          <button type="button" className="chat-peer" onClick={() => { if (isGroup) setCircleOpen(true); else navigate('/friends'); }}>
            {isGroup ? (
              <span className="avatar group-avatar" style={{ width: 40, height: 40 }}>
                {conv.avatar_url ? <img src={conv.avatar_url} alt="" /> : <span className="avatar-fallback tone-lavender"><Users size={18} /></span>}
              </span>
            ) : <Avatar name={directOther?.display_name || 'K'} src={directOther?.avatar_url} size={40} online={directOnline} />}
            <span className="chat-peer-text">
              <b className="truncate">{conv.kind === 'group' ? (conv.title || t('chats.untitledCircle')) : (directOther?.display_name || t('chats.untitledChat'))}</b>
              <small className={cn('truncate', otherTypingText && 'typing-text')}>
                {otherTypingText || (isGroup ? `${members.length} ${t('common.members')}` : directOnline ? t('common.online') : `@${directOther?.username || ''}`)}
              </small>
            </span>
          </button>
          <IconButton label={t('chats.searchMessages')} onClick={() => { setSearchOpen((v) => !v); setSearchText(''); }}><Search size={20} /></IconButton>
          <IconButton label={t('common.more')} onClick={() => setMenuOpen(true)}><MoreHorizontal size={21} /></IconButton>
        </div>
      </header>

      {searchOpen && (
        <div className="chat-subbar">
          <div className="chat-subbar-inner">
            <div className="input-group grow"><Search size={16} /><Input autoFocus value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder={t('chats.searchMessages')} /></div>
            <IconButton label={t('common.close')} size="sm" onClick={() => { setSearchOpen(false); setSearchText(''); }}><X size={17} /></IconButton>
          </div>
        </div>
      )}

      {searchOpen && searchText.trim() && (
        <div className="chat-search-panel">
          {searchResults.length === 0 ? <div className="search-empty">{t('chats.noResults')}</div> : searchResults.map((m) => {
            const sender = members.find((x) => x.user_id === m.sender_id)?.profile;
            return (
              <button key={m.id} type="button" className="search-result-row" onClick={() => { jumpTo(m.id); setSearchOpen(false); setSearchText(''); }}>
                <span className="grow"><b>{m.sender_id === uid ? t('common.you') : sender?.display_name || ''}</b><span>{m.body}</span></span>
                <small>{clockTime(m.created_at, lang)}</small>
              </button>
            );
          })}
        </div>
      )}

      {latestPin && (
        <div className="pinned-banner">
          <button type="button" className="pinned-main" onClick={() => setPinnedOpen(true)}>
            <Pin size={14} /><span className="truncate">{t('chats.pinnedMessages')} · {snippetFor(latestPin, t)}</span>
          </button>
          {pinnedMessages.length > 1 && <button type="button" className="pinned-count" onClick={() => setPinnedOpen(true)}>{pinnedMessages.length}</button>}
          <IconButton label={t('chats.jump')} size="sm" onClick={() => jumpTo(latestPin.id)}><ChevronDown size={15} /></IconButton>
        </div>
      )}

      <div className="chat-main">
        <div
          className="chat-scroll"
          ref={scrollRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            nearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
          }}
        >
          {isGroup && conv.announcement && (
            <div className="announcement-banner">
              <span className="announcement-ic"><Megaphone size={16} /></span>
              <div><b>{t('chats.announcement')}</b><p>{conv.announcement}</p></div>
            </div>
          )}
          {messages.length === 0 ? (
            <EmptyState
              icon={<MessageCircle size={26} />}
              title={t('chats.emptyTitle')}
              body={t('chats.noMessages')}
              action={<Button size="sm" variant="secondary" onClick={() => inputRef.current?.focus()}>{t('chats.sayHello')}</Button>}
            />
          ) : messages.map((m, idx) => {
            const prev = idx > 0 ? messages[idx - 1] : null;
            const showDay = !prev || new Date(prev.created_at).toDateString() !== new Date(m.created_at).toDateString();
            const isMe = m.sender_id === uid;
            const sender = members.find((x) => x.user_id === m.sender_id)?.profile;
            const showAuthor = Boolean(isGroup && !isMe && (!prev || prev.sender_id !== m.sender_id));
            const reply = m.reply_to_id ? messages.find((x) => x.id === m.reply_to_id) : null;
            const replySender = reply ? members.find((x) => x.user_id === reply.sender_id)?.profile : null;
            const rx = (room.reactions ?? []).filter((r) => r.message_id === m.id);
            const grouped = new Map<string, { count: number; mine: boolean }>();
            for (const r of rx) { const g = grouped.get(r.emoji) ?? { count: 0, mine: false }; g.count += 1; if (r.user_id === uid) g.mine = true; grouped.set(r.emoji, g); }
            const isPoll = m.kind === 'poll';
            const poll = isPoll ? room.polls.find((p) => p.message_id === m.id) : undefined;

            if (isPoll && poll) {
              const options = room.pollOptions.filter((o) => o.poll_id === poll.id);
              const votes = room.pollVotes.filter((v) => v.poll_id === poll.id);
              const total = votes.length;
              const myVote = votes.find((v) => v.user_id === uid);
              return (
                <div key={m.id}>
                  {showDay && <div className="day-divider"><span>{dayLabel(m.created_at, lang)}</span></div>}
                  <div id={`msg-${m.id}`} className={cn('msg-row', isMe ? 'me' : 'them', highlightId === m.id && 'is-highlighted')} {...bindPress(m)}>
                    {!isMe && isGroup && <span className="msg-avatar-slot">{showAuthor && sender ? <Avatar name={sender.display_name} src={sender.avatar_url} size={28} /> : null}</span>}
                    <div className="msg-col poll-col">
                      {showAuthor && <span className="msg-author">{sender?.display_name}</span>}
                      <div className={cn('poll-bubble', isMe && 'is-me')}>
                        <div className="poll-head"><span className="poll-icon"><BarChart3 size={16} /></span><div><small>{sender?.display_name || ''} · {clockTime(m.created_at, lang)}</small><b>{poll.question}</b></div></div>
                        <div className="poll-options">
                          {options.map((o) => {
                            const count = votes.filter((v) => v.option_id === o.id).length;
                            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                            const mine = myVote?.option_id === o.id;
                            return (
                              <button key={o.id} type="button" className={cn('poll-option', mine && 'is-mine')} disabled={voting === poll.id} onClick={() => void vote(poll, o)}>
                                <span className="poll-fill" style={{ width: `${pct}%` }} />
                                <span className="poll-option-label">{mine && <Check size={13} />} {o.label}</span>
                                <span className="poll-pct">{pct}%</span>
                              </button>
                            );
                          })}
                        </div>
                        <div className="poll-foot"><span>{t('chats.votes', { count: total })}</span><button type="button" className="text-link" onClick={() => setMenuMsg(m)}>{t('chats.messageMenu')}</button></div>
                      </div>
                      {grouped.size > 0 && (
                        <div className="reaction-row">
                          {[...grouped.entries()].map(([emoji, g]) => <button key={emoji} type="button" className={cn('reaction-chip', g.mine && 'is-mine')} onClick={() => void reactTo(m, emoji)}>{emoji}<span>{g.count}</span></button>)}
                          <button type="button" className="reaction-add" onClick={() => setMenuMsg(m)}><Smile size={13} /></button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div key={m.id}>
                {showDay && <div className="day-divider"><span>{dayLabel(m.created_at, lang)}</span></div>}
                {m.deleted_at ? (
                  <div id={`msg-${m.id}`} className="msg-deleted"><Trash2 size={12} /> {t('chats.deleted')}</div>
                ) : (
                  <div id={`msg-${m.id}`} className={cn('msg-row', isMe ? 'me' : 'them', highlightId === m.id && 'is-highlighted')} {...bindPress(m)}>
                    {!isMe && isGroup && <span className="msg-avatar-slot">{showAuthor && sender ? <Avatar name={sender.display_name} src={sender.avatar_url} size={28} /> : null}</span>}
                    <div className="msg-col">
                      {showAuthor && <span className="msg-author">{sender?.display_name}</span>}
                      <div className={cn('bubble', `bubble-${m.kind}`, isMe && 'is-me')}>
                        {reply && (
                          <button type="button" className="reply-preview" onClick={() => jumpTo(reply.id)}>
                            <b>{reply.sender_id === uid ? t('common.you') : replySender?.display_name || t('common.members')}</b>
                            <span>{snippetFor(reply, t)}</span>
                          </button>
                        )}
                        {m.kind === 'text' && (() => {
                          const tr = translations[m.id];
                          const showing = Boolean(tr && !showOriginal[m.id]);
                          return (
                            <>
                              <p className="msg-text">{showing ? tr?.text : m.body}</p>
                              {tr && (
                                <div className="translation-note">
                                  <Badge tone="sky">{showing ? t('chats.translatedLabel', { lang: langNative }) : t('chats.showTranslation')}</Badge>
                                  <button type="button" className="text-link" onClick={() => setShowOriginal((prev) => ({ ...prev, [m.id]: !prev[m.id] }))}>{showing ? t('chats.showOriginal') : t('chats.showTranslation')}</button>
                                </div>
                              )}
                            </>
                          );
                        })()}
                        {m.kind === 'image' && m.attachment_url && (
                          <>
                            <ChatImage
                              src={m.attachment_url}
                              alt={String(m.metadata?.name || t('chats.photo'))}
                              width={Number(m.metadata?.width) || 0}
                              height={Number(m.metadata?.height) || 0}
                              onOpen={() => {
                                if (suppressClick.current) return;
                                setLightbox({
                                  url: m.attachment_url as string,
                                  width: Number(m.metadata?.width) || undefined,
                                  height: Number(m.metadata?.height) || undefined,
                                  alt: String(m.metadata?.name || t('chats.photo')),
                                });
                              }}
                            />
                            {m.body && <p className="msg-text">{m.body}</p>}
                          </>
                        )}
                        {m.kind === 'video' && m.attachment_url && (
                          <video className="media-video" src={m.attachment_url} controls playsInline preload="metadata" />
                        )}
                        {m.kind === 'voice' && m.attachment_url && (
                          <div className="voice-bubble">
                            <span className="voice-ic"><Mic size={16} /></span>
                            <div className="grow"><span className="voice-label">{t('chats.voice')} · {formatRec(Number(m.metadata?.duration || 0))}</span><audio src={m.attachment_url} controls preload="none" /></div>
                          </div>
                        )}
                        {m.kind === 'file' && (
                          <a className="file-bubble" href={m.attachment_url || '#'} target="_blank" rel="noreferrer" download={typeof m.metadata?.name === 'string' ? m.metadata.name : undefined}>
                            <span className="file-ic"><FileText size={19} /></span>
                            <span className="grow"><b className="truncate">{typeof m.metadata?.name === 'string' ? m.metadata.name : t('chats.file')}</b><small>{formatBytes(Number(m.metadata?.size || 0))} · {t('chats.download')}</small></span>
                            <Download size={16} />
                          </a>
                        )}
                        {m.kind === 'sticker' && (
                          <div className="sticker-bubble"><span>{m.body}</span><small>{typeof m.metadata?.label === 'string' ? m.metadata.label : ''}</small></div>
                        )}
                        {m.kind === 'gif' && (
                          <div className="gif-bubble"><img src={`/gifs/${m.body}.gif`} alt={m.body} loading="lazy" /><small>{GIFS.find((g) => g.key === m.body) ? (lang.startsWith('zh') ? GIFS.find((g) => g.key === m.body)?.zh : GIFS.find((g) => g.key === m.body)?.en) : m.body}</small></div>
                        )}
                        <div className="msg-meta">
                          {m.edited_at && <span>{t('chats.edited')}</span>}
                          <span>{clockTime(m.created_at, lang)}</span>
                          {isMe && (() => {
                            const tick = tickFor(m);
                            return tick === 'sent' ? <Check size={13} aria-label={t('chats.sent')} /> : <CheckCheck size={14} className={cn('tick', tick === 'read' ? 'tick-read' : 'tick-delivered')} aria-label={tick === 'read' ? t('chats.read') : t('chats.delivered')} />;
                          })()}
                          <button type="button" className="msg-more" aria-label={t('chats.messageMenu')} onClick={() => setMenuMsg(m)}><MoreHorizontal size={14} /></button>
                        </div>
                      </div>
                      <div className="reaction-row">
                        {[...grouped.entries()].map(([emoji, g]) => <button key={emoji} type="button" className={cn('reaction-chip', g.mine && 'is-mine')} onClick={() => void reactTo(m, emoji)}>{emoji}<span>{g.count}</span></button>)}
                        {grouped.size > 0 && <button type="button" className="reaction-add" onClick={() => setMenuMsg(m)}><Smile size={13} /></button>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <div className="chat-composer-wrap">
          {panel && (
            <div className="picker-panel">
              {panel === 'emoji' && (
                <div className="emoji-grid">
                  {EMOJIS.map((e) => <button key={e} type="button" onClick={() => { setText((v) => v + e); inputRef.current?.focus(); }}>{e}</button>)}
                </div>
              )}
              {panel === 'sticker' && (
                <div className="sticker-grid">
                  {STICKERS.map((s) => (
                    <button key={s.e} type="button" className="sticker-item" onClick={() => void sendQuick('sticker', s.e, { label: lang.startsWith('zh') ? s.zh : s.en })}>
                      <span>{s.e}</span><small>{lang.startsWith('zh') ? s.zh : s.en}</small>
                    </button>
                  ))}
                </div>
              )}
              {panel === 'gif' && (
                <div className="gif-grid">
                  {GIFS.map((g) => (
                    <button key={g.key} type="button" className="gif-item" onClick={() => void sendQuick('gif', g.key)}>
                      <img src={`/gifs/${g.key}.gif`} alt={g.en} loading="lazy" /><small>{lang.startsWith('zh') ? g.zh : g.en}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {attachOpen && (
            <div className="attach-row">
              <button type="button" onClick={() => { setAttachOpen(false); openGallery(); }}><span className="attach-ic attach-lavender"><ImageIcon size={18} /></span><span>{t('chats.photo')}</span></button>
              <button type="button" onClick={() => videoInput.current?.click()}><span className="attach-ic attach-sky"><Film size={18} /></span><span>{t('chats.video')}</span></button>
              <button type="button" onClick={() => fileInput.current?.click()}><span className="attach-ic attach-mint"><Paperclip size={18} /></span><span>{t('chats.file')}</span></button>
              {isGroup && <button type="button" onClick={() => { setAttachOpen(false); setPollOpen(true); }}><span className="attach-ic attach-peach"><BarChart3 size={18} /></span><span>{t('chats.poll')}</span></button>}
            </div>
          )}
          {(replyTo || editing) && (
            <div className={cn('composer-context', editing && 'is-editing')}>
              {editing ? <Pencil size={16} /> : <Reply size={16} />}
              <div className="grow"><b>{editing ? t('chats.editing') : t('chats.replyingTo', { name: replyTo?.sender_id === uid ? t('common.you') : members.find((m) => m.user_id === replyTo?.sender_id)?.profile.display_name || t('common.members') })}</b><span>{editing ? editing.body : replyTo ? snippetFor(replyTo, t) : ''}</span></div>
              <IconButton label={t('common.close')} size="sm" onClick={() => { if (editing) { setEditing(null); setText(''); } setReplyTo(null); }}><X size={16} /></IconButton>
            </div>
          )}
          {sendError && <div className="composer-error">{sendError}</div>}
          {recording ? (
            <div className="recording-bar">
              <span className="rec-dot" />
              <b>{t('chats.recording')}</b>
              <span className="rec-time">{formatRec(recSecs)}</span>
              <span className="grow" />
              <Button size="sm" variant="ghost" icon={<X size={15} />} onClick={() => finishRecording(true)}>{t('chats.cancelRecording')}</Button>
              <Button size="sm" icon={<Check size={15} />} onClick={() => finishRecording(false)}>{t('chats.stopRecording')}</Button>
            </div>
          ) : (
            <div className="composer">
              <IconButton label={t('common.more')} onClick={() => { setAttachOpen((v) => !v); setPanel(null); }} className={cn(attachOpen && 'is-active')}><Plus size={21} /></IconButton>
              <IconButton label={t('chats.camera')} onClick={openCamera} className="composer-photo"><CameraIcon size={20} /></IconButton>
              <IconButton label={t('chats.gallery')} onClick={openGallery} className="composer-photo"><ImageIcon size={20} /></IconButton>
              <div className="composer-box">
                <textarea
                  ref={inputRef}
                  className="composer-input"
                  rows={1}
                  value={text}
                  placeholder={t('chats.messagePlaceholder')}
                  onChange={(e) => {
                    onTextChange(e.target.value);
                    e.currentTarget.style.height = 'auto';
                    e.currentTarget.style.height = `${Math.min(e.currentTarget.scrollHeight, 120)}px`;
                  }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void submitText(); } }}
                  maxLength={4000}
                />
                <IconButton label={t('chats.emoji')} size="sm" onClick={() => { setPanel(panel === 'emoji' ? null : 'emoji'); setAttachOpen(false); }}><Smile size={19} /></IconButton>
                <IconButton label={t('chats.sticker')} size="sm" onClick={() => { setPanel(panel === 'sticker' ? null : 'sticker'); setAttachOpen(false); }}><Sticker size={19} /></IconButton>
                <IconButton label={t('chats.gif')} size="sm" onClick={() => { setPanel(panel === 'gif' ? null : 'gif'); setAttachOpen(false); }}><Clapperboard size={19} /></IconButton>
              </div>
              {text.trim() || editing ? (
                <button type="button" className="send-btn" aria-label={editing ? t('common.save') : t('common.send')} disabled={sending} onClick={() => void submitText()}>
                  {sending ? <Spinner size={18} /> : editing ? <Check size={20} /> : <Send size={18} />}
                </button>
              ) : (
                <button type="button" className="send-btn send-mic" aria-label={t('chats.recordVoice')} disabled={voiceBusy} onClick={() => void startRecording()}>
                  {voiceBusy ? <Spinner size={18} /> : <Mic size={19} />}
                </button>
              )}
            </div>
          )}
          {uploading && <div className="uploading-note"><Spinner size={13} /> {t('common.uploading')}</div>}

          <input ref={imageInput} type="file" accept="image/*" hidden onChange={(e) => { void pickPhotoFile(e.target.files?.[0]); e.target.value = ''; }} />
          <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { void pickPhotoFile(e.target.files?.[0]); e.target.value = ''; }} />
          <input ref={videoInput} type="file" accept="video/mp4,video/webm" hidden onChange={(e) => { void pickFile('video', e.target.files?.[0]); e.target.value = ''; }} />
          <input ref={fileInput} type="file" hidden onChange={(e) => { void pickFile('file', e.target.files?.[0]); e.target.value = ''; }} />
        </div>
      </div>

      {/* Message options */}
      <Modal open={Boolean(menuMsg)} onClose={() => setMenuMsg(null)} title={t('chats.messageMenu')} size="sm">
        {menuMsg && (
          <div className="stack">
            <div className="menu-reactions">
              {REACTION_SET.map((emoji) => {
                const mine = room.reactions.some((r) => r.message_id === menuMsg.id && r.user_id === uid && r.emoji === emoji);
                return <button key={emoji} type="button" className={cn(mine && 'is-mine')} onClick={() => void reactTo(menuMsg, emoji)}>{emoji}</button>;
              })}
            </div>
            <div className="menu-list">
              <button type="button" className="menu-item" onClick={() => void copyMessage(menuMsg)}><span className="menu-icon"><Copy size={17} /></span><span className="grow"><b>{t('common.copy')}</b></span></button>
              <button type="button" className="menu-item has-border" onClick={() => beginReply(menuMsg)}><span className="menu-icon"><Reply size={17} /></span><span className="grow"><b>{t('chats.reply')}</b></span></button>
              <button type="button" className="menu-item has-border menu-danger" onClick={() => void deleteForMe(menuMsg)}><span className="menu-icon menu-icon-danger"><Trash2 size={17} /></span><span className="grow"><b>{t('chats.deleteForMe')}</b></span></button>
              {canDeleteForEveryone(menuMsg, uid) && <button type="button" className="menu-item has-border menu-danger" onClick={() => { setDeleteTarget(menuMsg); setMenuMsg(null); }}><span className="menu-icon menu-icon-danger"><Trash2 size={17} /></span><span className="grow"><b>{t('chats.deleteForEveryone')}</b></span></button>}
              {menuMsg.kind === 'text' && menuMsg.body && <button type="button" className="menu-item has-border" disabled={Boolean(translating[menuMsg.id])} onClick={() => void translate(menuMsg)}><span className="menu-icon"><Sparkles size={17} /></span><span className="grow"><b>{translating[menuMsg.id] ? t('chats.translating') : t('chats.translate')}</b><small>{langNative}</small></span></button>}
              <button type="button" className="menu-item has-border" onClick={() => { if (room.pins.some((p) => p.message_id === menuMsg.id)) { void doUnpin(menuMsg.id); setMenuMsg(null); } else void doPin(menuMsg); }}><span className="menu-icon"><Pin size={17} /></span><span className="grow"><b>{room.pins.some((p) => p.message_id === menuMsg.id) ? t('chats.unpin') : t('chats.pin')}</b></span></button>
              {menuMsg.sender_id === uid && menuMsg.kind === 'text' && <button type="button" className="menu-item has-border" onClick={() => startEdit(menuMsg)}><span className="menu-icon"><Pencil size={17} /></span><span className="grow"><b>{t('chats.editMessage')}</b></span></button>}
              {menuMsg.sender_id !== uid && <button type="button" className="menu-item has-border menu-danger" onClick={() => { setReportMsg(menuMsg); setMenuMsg(null); }}><span className="menu-icon menu-icon-danger"><Flag size={17} /></span><span className="grow"><b>{t('common.report')}</b></span></button>}
            </div>
          </div>
        )}
      </Modal>

      {/* Chat menu */}
      <Modal open={menuOpen} onClose={() => setMenuOpen(false)} title={conv.kind === 'group' ? (conv.title || 'Circle') : (directOther?.display_name || 'Chat')} subtitle={isGroup ? `${members.length} ${t('common.members')}` : `@${directOther?.username || ''}`} size="sm">
        <div className="menu-list">
          <button type="button" className="menu-item" onClick={() => { setMenuOpen(false); setPinnedOpen(true); }}><span className="menu-icon"><Pin size={17} /></span><span className="grow"><b>{t('chats.pinnedMessages')}</b><small>{pinnedMessages.length}</small></span></button>
          {isGroup && <button type="button" className="menu-item has-border" onClick={() => { setMenuOpen(false); setCircleOpen(true); }}><span className="menu-icon"><Settings size={17} /></span><span className="grow"><b>{t('chats.circleInfo')}</b><small>{t('chats.groupSettings')}</small></span></button>}
          <button type="button" className="menu-item has-border" onClick={() => void toggleMute()}><span className="menu-icon">{myMembership?.muted ? <BellRing size={17} /> : <BellOff size={17} />}</span><span className="grow"><b>{myMembership?.muted ? t('chats.unmute') : t('chats.mute')}</b></span></button>
          <button type="button" className="menu-item has-border" onClick={() => void toggleArchive()}><span className="menu-icon">{myMembership?.archived ? <ArchiveRestore size={17} /> : <Archive size={17} />}</span><span className="grow"><b>{myMembership?.archived ? t('chats.unarchive') : t('chats.archive')}</b></span></button>
          <button type="button" className="menu-item has-border" onClick={() => { setMenuOpen(false); setSearchOpen(true); }}><span className="menu-icon"><Search size={17} /></span><span className="grow"><b>{t('chats.searchMessages')}</b></span></button>
        </div>
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={() => void doDelete()} title={t('chats.deleteForEveryone')} body={t('chats.deleteForEveryoneConfirm')} confirmLabel={t('common.delete')} cancelLabel={t('common.cancel')} danger loading={deleting} />
      <PinListModal open={pinnedOpen} onClose={() => setPinnedOpen(false)} pins={room.pins} messages={messages} onJump={jumpTo} onUnpin={(id) => void doUnpin(id)} />
      <PollModal open={pollOpen} onClose={() => setPollOpen(false)} conversationId={conversationId} onCreated={() => { void qc.invalidateQueries({ queryKey: ['chat', conversationId, uid] }); }} />
      {isGroup && <CircleSettingsModal open={circleOpen} onClose={() => setCircleOpen(false)} room={room} onChanged={() => { void roomQuery.refetch(); }} onLeft={() => navigate('/chats', { replace: true })} />}
      <ReportModal open={Boolean(reportMsg)} onClose={() => setReportMsg(null)} reportedUserId={reportMsg?.sender_id} conversationId={conversationId} messageId={reportMsg?.id} name={members.find((m) => m.user_id === reportMsg?.sender_id)?.profile.display_name} />
      <Lightbox src={lightbox?.url ?? null} onClose={() => setLightbox(null)} alt={lightbox?.alt} closeLabel={t('chats.closeImage')} />
    </div>
  );
}
