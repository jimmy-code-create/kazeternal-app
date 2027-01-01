import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  BarChart3, Check, Copy, Crown, Hash, Megaphone, Pin, Plus, Send, Shield, Trash2, UserMinus, UserPlus, Users, X,
} from 'lucide-react';
import {
  Avatar, Badge, Button, ConfirmDialog, EmptyState, FieldShell, IconButton, Input, Modal, Spinner, Textarea, Toggle,
} from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../stores/auth';
import { useFriendProfiles } from '../../hooks/useChat';
import { useT } from '../../i18n';
import { toast } from '../../stores/ui';
import { cn, copyToClipboard, getErrorMessage, timeAgo } from '../../lib/utils';
import { uploadMedia } from '../../lib/upload';
import type { ChatRoomData } from '../../services/chat';
import type { ConversationMemberWithProfile, Message } from '../../types';

export function PinListModal({
  open, onClose, pins, messages, onJump, onUnpin,
}: {
  open: boolean; onClose: () => void; pins: ChatRoomData['pins']; messages: Message[];
  onJump: (id: string) => void; onUnpin: (id: string) => void;
}) {
  const { t, lang } = useT();
  const byId = new Map(messages.map((m) => [m.id, m]));
  return (
    <Modal open={open} onClose={onClose} title={t('chats.pinnedMessages')} size="md">
      {pins.length === 0 ? <EmptyState icon={<Pin size={23} />} title={t('chats.pinnedMessages')} body={t('chats.noResults')} compact /> : (
        <div className="stack-sm">
          {pins.map((p) => {
            const m = byId.get(p.message_id);
            return (
              <div key={p.message_id} className="pin-row card">
                <button type="button" className="grow pin-jump" onClick={() => { onJump(p.message_id); onClose(); }}>
                  <b>{m?.sender_id === useAuthStore.getState().user?.id ? t('common.you') : t('common.members')}</b>
                  <span>{m ? (m.kind === 'text' || m.kind === 'poll' ? m.body : m.kind === 'voice' ? `🎙️ ${t('chats.voice')}` : `📎 ${t('chats.file')}`) : t('chats.deleted')}</span>
                  <small>{timeAgo(p.created_at, lang)}</small>
                </button>
                <IconButton label={t('chats.unpin')} size="sm" onClick={() => onUnpin(p.message_id)}><X size={16} /></IconButton>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

export function PollModal({
  open, onClose, conversationId, onCreated,
}: { open: boolean; onClose: () => void; conversationId: string; onCreated: () => void }) {
  const { t } = useT();
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (open) { setQuestion(''); setOptions(['', '']); setError(''); setBusy(false); } }, [open]);

  const submit = async () => {
    setError('');
    const cleanQuestion = question.trim();
    const cleanOptions = options.map((o) => o.trim()).filter(Boolean);
    if (!cleanQuestion) { setError(t('errors.required')); return; }
    if (cleanOptions.length < 2) { setError(t('chats.pollHint')); return; }
    setBusy(true);
    try {
      const { error: rpcError } = await supabase.rpc('create_poll', { p_conv: conversationId, p_question: cleanQuestion, p_options: cleanOptions });
      if (rpcError) throw rpcError;
      toast(t('toast.pollPosted'));
      onCreated();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, t('errors.generic')));
    } finally { setBusy(false); }
  };

  return (
    <Modal
      open={open} onClose={onClose} title={t('chats.poll')} subtitle={t('chats.pollHint')} size="md"
      footer={(
        <>
          <Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
          <Button loading={busy} icon={<BarChart3 size={16} />} onClick={() => void submit()}>{t('chats.createPoll')}</Button>
        </>
      )}
    >
      <div className="stack">
        {error && <div className="form-error" role="alert">{error}</div>}
        <FieldShell label={t('chats.pollQuestion')}>
          <Input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={200} placeholder={t('chats.pollQuestion')} />
        </FieldShell>
        <div className="stack-sm">
          {options.map((opt, idx) => (
            <div key={idx} className="row">
              <span className="poll-option-index">{idx + 1}</span>
              <Input value={opt} onChange={(e) => setOptions((prev) => prev.map((p, i) => (i === idx ? e.target.value : p)))} placeholder={`${t('chats.pollOptions')} ${idx + 1}`} maxLength={100} />
              {options.length > 2 && <IconButton label={t('common.remove')} size="sm" onClick={() => setOptions((prev) => prev.filter((_, i) => i !== idx))}><X size={16} /></IconButton>}
            </div>
          ))}
          {options.length < 6 && <Button size="sm" variant="ghost" icon={<Plus size={15} />} onClick={() => setOptions((prev) => [...prev, ''])}>{t('chats.pollOptions')}</Button>}
        </div>
      </div>
    </Modal>
  );
}

export default function CircleSettingsModal({
  open, onClose, room, onChanged, onLeft,
}: {
  open: boolean; onClose: () => void; room: ChatRoomData; onChanged: () => void; onLeft: () => void;
}) {
  const { t, lang } = useT();
  const uid = useAuthStore((s) => s.user?.id) as string;
  const qc = useQueryClient();
  const conv = room.conversation;
  const me = room.members.find((m) => m.user_id === uid);
  const isAdmin = me?.role === 'owner' || me?.role === 'admin';
  const isOwner = me?.role === 'owner';
  const [title, setTitle] = useState(conv.title || '');
  const [desc, setDesc] = useState(conv.description || '');
  const [announcement, setAnnouncement] = useState(conv.announcement || '');
  const [avatarUrl, setAvatarUrl] = useState(conv.avatar_url || '');
  const [inviteCode, setInviteCode] = useState('');
  const [selectedAdd, setSelectedAdd] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<ConversationMemberWithProfile | null>(null);
  const [muted, setMuted] = useState(me?.muted ?? false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { data: friends = [] } = useFriendProfiles();
  const memberIds = new Set(room.members.map((m) => m.user_id));
  const addable = friends.filter((f) => !memberIds.has(f.id));

  useEffect(() => {
    if (open) {
      setTitle(conv.title || ''); setDesc(conv.description || ''); setAnnouncement(conv.announcement || '');
      setAvatarUrl(conv.avatar_url || ''); setInviteCode(''); setSelectedAdd(new Set()); setError(''); setBusy('');
      setMuted(me?.muted ?? false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const refresh = () => { onChanged(); void qc.invalidateQueries({ queryKey: ['conversations', uid] }); };

  const saveInfo = async () => {
    setError('');
    if (!title.trim()) { setError(t('errors.required')); return; }
    setBusy('save');
    try {
      const { error: e1 } = await supabase.rpc('update_group', { p_conv: conv.id, p_title: title.trim(), p_description: desc.trim(), p_avatar_url: avatarUrl || null });
      if (e1) throw e1;
      const { error: e2 } = await supabase.rpc('set_group_announcement', { p_conv: conv.id, p_text: announcement.trim() });
      if (e2) throw e2;
      toast(t('settings.saved'));
      refresh();
    } catch (err) { setError(getErrorMessage(err, t('errors.generic'))); }
    finally { setBusy(''); }
  };

  const changeAvatar = async (file: File | undefined) => {
    if (!file) return;
    setBusy('avatar'); setError('');
    try {
      const url = await uploadMedia(file, uid, 'avatars', file.name);
      const { error: e1 } = await supabase.rpc('update_group', { p_conv: conv.id, p_title: title.trim() || conv.title || 'Circle', p_description: desc.trim(), p_avatar_url: url });
      if (e1) throw e1;
      setAvatarUrl(url); toast(t('settings.saved')); refresh();
    } catch (err) { setError(getErrorMessage(err, t('errors.upload'))); }
    finally { setBusy(''); }
  };

  const createInvite = async () => {
    setBusy('invite'); setError('');
    try {
      const { data, error: rpcError } = await supabase.rpc('create_group_invite', { p_conv: conv.id });
      if (rpcError) throw rpcError;
      const code = data as string;
      setInviteCode(code);
      const ok = await copyToClipboard(code);
      if (ok) toast(t('chats.inviteCopied'));
    } catch (err) { setError(getErrorMessage(err, t('errors.generic'))); }
    finally { setBusy(''); }
  };

  const addMembers = async () => {
    if (selectedAdd.size === 0) return;
    setBusy('add'); setError('');
    try {
      const { error: rpcError } = await supabase.rpc('add_group_members', { p_conv: conv.id, p_user_ids: [...selectedAdd] });
      if (rpcError) throw rpcError;
      setSelectedAdd(new Set()); toast(t('common.added')); refresh();
    } catch (err) { setError(getErrorMessage(err, t('errors.generic'))); }
    finally { setBusy(''); }
  };

  const makeAdmin = async (userId: string) => {
    setBusy(userId); setError('');
    try {
      const { error: rpcError } = await supabase.rpc('set_member_role', { p_conv: conv.id, p_user: userId, p_role: 'admin' });
      if (rpcError) throw rpcError;
      toast(t('settings.saved')); refresh();
    } catch (err) { setError(getErrorMessage(err, t('errors.generic'))); }
    finally { setBusy(''); }
  };

  const removeMember = async () => {
    if (!removeTarget) return;
    setBusy('remove'); setError('');
    try {
      const { error: rpcError } = await supabase.rpc('remove_group_member', { p_conv: conv.id, p_user: removeTarget.user_id });
      if (rpcError) throw rpcError;
      setRemoveTarget(null); toast(t('common.saved')); refresh();
    } catch (err) { setError(getErrorMessage(err, t('errors.generic'))); }
    finally { setBusy(''); }
  };

  const toggleMute = async (value: boolean) => {
    setMuted(value);
    try {
      const { error } = await supabase.from('conversation_members').update({ muted: value }).match({ conversation_id: conv.id, user_id: uid });
      if (error) throw error;
      toast(t('settings.saved'));
    } catch (err) { setMuted(!value); toast(getErrorMessage(err, t('errors.generic')), 'error'); }
  };

  const leave = async () => {
    setBusy('leave'); setError('');
    try {
      const { error: rpcError } = await supabase.rpc('leave_group', { p_conv: conv.id });
      if (rpcError) throw rpcError;
      setConfirmLeave(false); toast(t('toast.leftCircle')); void qc.invalidateQueries({ queryKey: ['conversations', uid] }); onLeft();
    } catch (err) { setError(getErrorMessage(err, t('errors.generic'))); }
    finally { setBusy(''); }
  };

  return (
    <>
      <Modal open={open} onClose={onClose} title={t('chats.circleInfo')} subtitle={`${room.members.length} ${t('common.members')}`} size="lg">
        <div className="stack">
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="circle-head">
            <div className="avatar-edit-wrap">
              <span className="avatar group-avatar" style={{ width: 74, height: 74 }}>
                {avatarUrl ? <img src={avatarUrl} alt="" /> : <span className="avatar-fallback tone-lavender"><Users size={28} /></span>}
              </span>
              {isAdmin && <button type="button" className="avatar-edit-btn" onClick={() => fileRef.current?.click()} aria-label={t('profile.changeAvatar')}>{busy === 'avatar' ? <Spinner size={14} /> : <Plus size={15} />}</button>}
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { void changeAvatar(e.target.files?.[0]); e.target.value = ''; }} />
            </div>
            <div className="grow">
              {isAdmin ? (
                <div className="stack-sm">
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} placeholder={t('chats.circleName')} />
                  <Input value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={200} placeholder={t('chats.circleDesc')} />
                </div>
              ) : (
                <div><b style={{ fontSize: 18 }}>{conv.title}</b><p className="small muted">{conv.description || t('chats.circleDesc')}</p></div>
              )}
            </div>
          </div>

          {isAdmin && (
            <div className="card-soft card-pad stack-sm">
              <FieldShell label={t('chats.announcement')} hint={`${announcement.length}/300`}>
                <Textarea value={announcement} onChange={(e) => setAnnouncement(e.target.value)} maxLength={300} placeholder={t('chats.setAnnouncement')} style={{ minHeight: 76 }} />
              </FieldShell>
              <div className="row" style={{ justifyContent: 'flex-end' }}>
                <Button size="sm" loading={busy === 'save'} icon={<Megaphone size={15} />} onClick={() => void saveInfo()}>{t('chats.saveAnnouncement')}</Button>
              </div>
            </div>
          )}

          <div className="row-between">
            <span className="field-label">{t('chats.inviteCode')}</span>
            {isAdmin ? <Button size="sm" variant="secondary" loading={busy === 'invite'} icon={<Hash size={14} />} onClick={() => void createInvite()}>{inviteCode ? t('chats.createInvite') : t('chats.createInvite')}</Button> : null}
          </div>
          {inviteCode && (
            <button type="button" className="invite-code-box" onClick={() => void copyToClipboard(inviteCode)}>
              <b>{inviteCode}</b><span><Copy size={13} /> {t('common.copy')}</span>
            </button>
          )}
          {!inviteCode && isAdmin && <p className="form-note">{t('chats.inviteCopied')}</p>}

          <div>
            <div className="row-between" style={{ marginBottom: 8 }}><span className="field-label">{t('common.members')}</span><Badge>{room.members.length}</Badge></div>
            <div className="member-list">
              {room.members.map((m) => (
                <div key={m.user_id} className="member-row">
                  <Avatar name={m.profile.display_name} src={m.profile.avatar_url} size={38} />
                  <div className="grow"><b>{m.profile.display_name}{m.user_id === uid ? ` (${t('common.you')})` : ''}</b><span className="small muted">@{m.profile.username}</span></div>
                  {m.role === 'owner' && <Badge tone="peach"><Crown size={11} /> {t('common.owner')}</Badge>}
                  {m.role === 'admin' && <Badge tone="lavender"><Shield size={11} /> {t('common.admin')}</Badge>}
                  {isOwner && m.user_id !== uid && m.role === 'member' && <Button size="sm" variant="ghost" loading={busy === m.user_id} onClick={() => void makeAdmin(m.user_id)}>{t('chats.makeAdmin')}</Button>}
                  {isAdmin && m.user_id !== uid && m.role !== 'owner' && <IconButton label={t('chats.removeMember')} size="sm" onClick={() => setRemoveTarget(m)}><UserMinus size={15} /></IconButton>}
                </div>
              ))}
            </div>
          </div>

          {isAdmin && (
            <div>
              <span className="field-label" style={{ marginBottom: 8, display: 'block' }}>{t('chats.addMembers')}</span>
              {addable.length === 0 ? <p className="form-note">{t('friends.emptyBody')}</p> : (
                <>
                  <div className="chip-select">
                    {addable.map((f) => (
                      <button key={f.id} type="button" className={cn('select-chip', selectedAdd.has(f.id) && 'is-selected')} onClick={() => setSelectedAdd((prev) => { const n = new Set(prev); if (n.has(f.id)) n.delete(f.id); else n.add(f.id); return n; })}>
                        <Avatar name={f.display_name} src={f.avatar_url} size={24} /><span>{f.display_name}</span>{selectedAdd.has(f.id) && <Check size={13} />}
                      </button>
                    ))}
                  </div>
                  {selectedAdd.size > 0 && <Button size="sm" style={{ marginTop: 8 }} loading={busy === 'add'} icon={<UserPlus size={14} />} onClick={() => void addMembers()}>{t('chats.addMembers')} · {selectedAdd.size}</Button>}
                </>
              )}
            </div>
          )}

          <hr className="divider" />
          <div className="row-between">
            <div><b>{t('chats.mute')}</b><p className="small muted">{t('settings.notificationsDesc')}</p></div>
            <Toggle label={t('chats.mute')} checked={muted} onChange={(v) => void toggleMute(v)} />
          </div>
          <Button variant="danger" icon={<Trash2 size={16} />} onClick={() => setConfirmLeave(true)}>{t('chats.leaveCircle')}</Button>
        </div>
      </Modal>
      <ConfirmDialog
        open={Boolean(removeTarget)} onClose={() => setRemoveTarget(null)} onConfirm={() => void removeMember()}
        title={t('chats.removeMember')} body={removeTarget ? `${removeTarget.profile.display_name} · @${removeTarget.profile.username}` : ''}
        confirmLabel={t('common.remove')} cancelLabel={t('common.cancel')} danger loading={busy === 'remove'}
      />
      <ConfirmDialog
        open={confirmLeave} onClose={() => setConfirmLeave(false)} onConfirm={() => void leave()}
        title={t('chats.leaveCircle')} body={t('chats.leaveConfirm')} confirmLabel={t('common.leave')} cancelLabel={t('common.cancel')} danger loading={busy === 'leave'}
      />
    </>
  );
}
