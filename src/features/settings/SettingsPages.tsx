import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Ban, Bell, BellRing, Check, ChevronRight, Clock3, Database, Download, Eye, FileJson, Flag,
  Gamepad2, Globe2, HeartHandshake, Languages, LockKeyhole, LogOut, Mail, MessageCircle, Moon, MoonStar,
  Palette, ShieldCheck, Smartphone, Sparkles, Sun, Trash2, UserRound, UserPlus, Users, X,
} from 'lucide-react';
import {
  Avatar, Badge, Button, ConfirmDialog, EmptyState, ErrorState, IconButton, Modal, PageHeader, Segmented, Select, Spinner, Toggle,
} from '../../components/ui';
import { supabase, isNative, uniqueChannel } from '../../lib/supabase';
import { useAuthStore } from '../../stores/auth';
import { LANGUAGES, useT } from '../../i18n';
import { toast } from '../../stores/ui';
import { cn, formatDate, getErrorMessage, timeAgo } from '../../lib/utils';
import { fetchProfilesByIds } from '../../services/chat';
import { APP_VERSION, fetchLatestVersion, isNewerVersion } from '../../lib/version';
import type { Notification, Profile, ThemeMode } from '../../types';

function SubHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const navigate = useNavigate();
  const { t } = useT();
  return (
    <>
      <button type="button" className="text-link back-link" onClick={() => navigate(-1)}><ArrowLeft size={16} /> {t('common.back')}</button>
      <PageHeader title={title} subtitle={subtitle} />
    </>
  );
}

function SettingRow({
  icon, title, desc, right, onClick, danger,
}: { icon: ReactNode; title: string; desc?: string; right?: ReactNode; onClick?: () => void; danger?: boolean }) {
  const content = (
    <>
      <span className={cn('menu-icon', danger && 'menu-icon-danger')}>{icon}</span>
      <span className="grow"><b>{title}</b>{desc && <small>{desc}</small>}</span>
      {right ?? (onClick ? <ChevronRight size={17} className="faint" /> : null)}
    </>
  );
  if (onClick) return <button type="button" className="menu-item" onClick={onClick}>{content}</button>;
  return <div className="menu-item">{content}</div>;
}

/* ================= Settings home ================= */
export function SettingsScreen() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const { profile, settings } = useAuthStore();
  const languageNative = LANGUAGES.find((l) => l.code === (settings?.language || lang))?.native || 'English';
  const themeKey = (settings?.theme || 'system') as ThemeMode;
  const { data: latestVersion } = useQuery({
    queryKey: ['latest-release'],
    queryFn: () => fetchLatestVersion(),
    staleTime: 60 * 60 * 1000,
    retry: false,
  });
  const updateAvailable = isNewerVersion(latestVersion);
  return (
    <div className="page page-mid">
      <PageHeader title={t('settings.title')} subtitle={t('settings.preferences')} />
      <div className="menu-list card">
        <SettingRow icon={<Languages size={18} />} title={t('profile.language')} desc={languageNative} onClick={() => navigate('/settings/language')} />
        <div className="divider" />
        <SettingRow icon={<Palette size={18} />} title={t('profile.theme')} desc={t(`theme.${themeKey}`)} onClick={() => navigate('/settings/theme')} />
        <div className="divider" />
        <SettingRow icon={<LockKeyhole size={18} />} title={t('privacy.title')} desc={t('settings.privacyDesc')} onClick={() => navigate('/settings/privacy')} />
        <div className="divider" />
        <SettingRow icon={<BellRing size={18} />} title={t('notifications.title')} desc={t('settings.notificationsDesc')} onClick={() => navigate('/settings/notifications')} />
        <div className="divider" />
        <SettingRow icon={<MoonStar size={18} />} title={t('wellbeing.title')} desc={t('settings.wellbeingDesc')} onClick={() => navigate('/settings/wellbeing')} />
        <div className="divider" />
        <SettingRow icon={<Ban size={18} />} title={t('profile.blockedUsers')} desc={t('privacy.title')} onClick={() => navigate('/settings/blocked')} />
        <div className="divider" />
        <SettingRow icon={<UserRound size={18} />} title={t('account.title')} desc={profile?.username ? `@${profile.username}` : ''} onClick={() => navigate('/settings/account')} />
        <div className="divider" />
        <SettingRow
          icon={<Smartphone size={18} />}
          title={t('settings.appVersion')}
          desc={t('settings.version', { version: APP_VERSION })}
          right={updateAvailable ? <span className="settings-update-note">{t('settings.updateAvailable', { version: latestVersion ?? '' })}</span> : undefined}
        />
      </div>
      <div className="card card-pad settings-about">
        <span className="empty-icon"><Sparkles size={22} /></span>
        <div>
          <b>Kazeternal</b>
          <p className="small muted">{t('brand.meaning')}</p>
          <p className="tiny faint" style={{ marginTop: 4 }}>{t('settings.version', { version: APP_VERSION })}</p>
        </div>
      </div>
    </div>
  );
}

/* ================= Appearance ================= */
export function ThemePage() {
  const { t } = useT();
  const { settings, saveSettings } = useAuthStore();
  const current = settings?.theme || 'system';
  const choose = async (theme: ThemeMode) => {
    try { await saveSettings({ theme }); toast(t('settings.saved')); }
    catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
  };
  const options: { value: ThemeMode; icon: typeof Sun; title: string; desc: string }[] = [
    { value: 'dark', icon: Moon, title: t('theme.dark'), desc: t('theme.darkDesc') },
    { value: 'light', icon: Sun, title: t('theme.light'), desc: t('theme.lightDesc') },
    { value: 'system', icon: Smartphone, title: t('theme.system'), desc: t('theme.systemDesc') },
  ];
  return (
    <div className="page page-narrow">
      <SubHeader title={t('profile.theme')} subtitle={t('settings.themeDesc')} />
      <div className="theme-grid">
        {options.map((opt) => (
          <button key={opt.value} type="button" className={cn('theme-card', `theme-preview-${opt.value}`, current === opt.value && 'is-active')} onClick={() => void choose(opt.value)}>
            <div className="theme-mock">
              <span className="mock-side"><i /><i /><i /></span>
              <span className="mock-main"><i /><i /><i /><i /></span>
            </div>
            <div className="theme-card-text">
              <span className="theme-card-title"><opt.icon size={16} /> {opt.title}</span>
              <small>{opt.desc}</small>
            </div>
            {current === opt.value && <span className="theme-check"><Check size={14} /></span>}
          </button>
        ))}
      </div>
      <p className="form-note" style={{ marginTop: 16 }}>{t('settings.themeNote')}</p>
    </div>
  );
}

/* ================= Language ================= */
export function LanguagePage() {
  const { t, lang } = useT();
  const { settings, saveSettings } = useAuthStore();
  const current = settings?.language || lang;
  const choose = async (code: string) => {
    try { await saveSettings({ language: code }); toast(t('settings.saved')); }
    catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
  };
  return (
    <div className="page page-narrow">
      <SubHeader title={t('profile.language')} subtitle={t('settings.languageDesc')} />
      <div className="language-list card">
        {LANGUAGES.map((l) => (
          <button key={l.code} type="button" className={cn('language-row', current === l.code && 'is-active')} onClick={() => void choose(l.code)}>
            <span className="lang-code">{l.code.slice(0, 2).toUpperCase()}</span>
            <span className="grow"><b>{l.native}</b><small>{l.name}</small></span>
            {current === l.code && <span className="lang-check"><Check size={15} /></span>}
          </button>
        ))}
      </div>
      <p className="form-note" style={{ marginTop: 14 }}>{t('settings.languageNote')}</p>
    </div>
  );
}

/* ================= Privacy ================= */
async function exportData(userId: string) {
  const queries = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('user_settings').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('conversations').select('*'),
    supabase.from('conversation_members').select('*').eq('user_id', userId),
    supabase.from('messages').select('*').order('created_at', { ascending: true }),
    supabase.from('friendships').select('*').or(`user_id.eq.${userId},friend_id.eq.${userId}`),
    supabase.from('friend_requests').select('*').or(`sender_id.eq.${userId},receiver_id.eq.${userId}`),
    supabase.from('blocks').select('*').eq('blocker_id', userId),
    supabase.from('reports').select('*').eq('reporter_id', userId),
    supabase.from('notifications').select('*').eq('user_id', userId),
  ]);
  const [profile, settings, conversations, memberships, messages, friendships, requests, blocks, reports, notifications] = queries;
  const firstError = queries.find((q) => q.error)?.error;
  if (firstError) throw firstError;
  return {
    exported_at: new Date().toISOString(), app: 'Kazeternal', version: APP_VERSION,
    profile: profile.data, settings: settings.data, conversations: conversations.data,
    memberships: memberships.data, messages: messages.data, friendships: friendships.data,
    friend_requests: requests.data, blocks: blocks.data, reports: reports.data, notifications: notifications.data,
  };
}

export function PrivacyPage() {
  const { t } = useT();
  const navigate = useNavigate();
  const { settings, saveSettings, signOutOthers, signOut } = useAuthStore();
  const [busy, setBusy] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const patch = async (p: Parameters<typeof saveSettings>[0]) => {
    try { await saveSettings(p); }
    catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
  };
  if (!settings) return <div className="page-loader"><Spinner /></div>;

  const doExport = async () => {
    setBusy('export');
    try {
      const data = await exportData(settings.user_id);
      const json = JSON.stringify(data, null, 2);
      const filename = `kazeternal-export-${new Date().toISOString().slice(0, 10)}.json`;
      if (isNative) {
        const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
        const { Share } = await import('@capacitor/share');
        const written = await Filesystem.writeFile({ path: filename, data: json, directory: Directory.Cache, encoding: Encoding.UTF8 });
        await Share.share({ title: 'Kazeternal data export', url: written.uri, dialogTitle: t('privacy.exportData') });
      } else {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      }
      toast(t('privacy.dataExported'));
    } catch (err) {
      toast(getErrorMessage(err, t('errors.generic')), 'error');
    } finally { setBusy(''); }
  };

  const doSignOutOthers = async () => {
    setBusy('sessions');
    try { await signOutOthers(); toast(t('privacy.signedOutAll')); }
    catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
    finally { setBusy(''); }
  };

  const deleteAccount = async () => {
    setBusy('delete');
    try {
      const { data, error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
      if (error) {
        let detail = error.message;
        try {
          const ctx = (error as { context?: Response }).context;
          if (ctx) { const body = await ctx.json(); if (body?.error) detail = body.error; }
        } catch { /* ignore */ }
        throw new Error(detail);
      }
      if (!data?.deleted) throw new Error('Account deletion did not complete');
      await signOut();
      navigate('/login', { replace: true });
    } catch (err) {
      toast(getErrorMessage(err, t('errors.generic')), 'error');
      setBusy('');
      setConfirmDelete(false);
    }
  };

  return (
    <div className="page page-narrow">
      <SubHeader title={t('privacy.title')} subtitle={t('privacy.visibilityDesc')} />
      <div className="stack">
        <section className="card card-pad stack">
          <div className="row-between"><div><b>{t('privacy.onlineVisibility')}</b><p className="small muted">{t('privacy.visibilityDesc')}</p></div><Eye size={18} className="faint" /></div>
          <Segmented value={settings.online_visibility} onChange={(v) => void patch({ online_visibility: v })} options={[
            { value: 'everyone', label: t('privacy.visibilityEveryone') }, { value: 'friends', label: t('privacy.visibilityFriends') }, { value: 'nobody', label: t('privacy.visibilityNobody') },
          ]} />
        </section>
        <section className="card card-pad">
          <SettingRow icon={<Check size={18} />} title={t('privacy.readReceipts')} desc={t('privacy.readReceiptsDesc')} right={<Toggle label={t('privacy.readReceipts')} checked={settings.read_receipts} onChange={(v) => void patch({ read_receipts: v })} />} />
        </section>
        <section className="card card-pad stack">
          <div><b>{t('privacy.profileVisibility')}</b></div>
          <Segmented value={settings.profile_visibility} onChange={(v) => void patch({ profile_visibility: v })} options={[
            { value: 'everyone', label: t('privacy.profileEveryone') }, { value: 'friends', label: t('privacy.profileFriends') },
          ]} />
          <p className="small muted">{t('privacy.discoverabilityNote')}</p>
        </section>
        <section className="card card-pad">
          <SettingRow icon={<MessageCircle size={18} />} title={t('privacy.messageRequests')} desc={t('privacy.messageRequestsDesc')} right={<Toggle label={t('privacy.messageRequests')} checked={settings.allow_message_requests} onChange={(v) => void patch({ allow_message_requests: v })} />} />
        </section>
        <section className="card card-pad stack">
          <div className="row-between"><div><b>{t('privacy.sessions')}</b><p className="small muted">{t('privacy.currentSession')}</p></div><Smartphone size={18} className="faint" /></div>
          <Button variant="secondary" loading={busy === 'sessions'} onClick={() => void doSignOutOthers()}>{t('privacy.signOutAll')}</Button>
        </section>
        <section className="card card-pad">
          <SettingRow icon={<FileJson size={18} />} title={t('privacy.exportData')} desc={t('privacy.exportDesc')} right={<Button size="sm" variant="secondary" icon={<Download size={14} />} loading={busy === 'export'} onClick={() => void doExport()}>{t('privacy.export')}</Button>} />
        </section>
        <section className="card card-pad danger-zone">
          <SettingRow danger icon={<Trash2 size={18} />} title={t('privacy.deleteAccount')} desc={t('privacy.deleteDesc')} right={<Button size="sm" variant="danger" onClick={() => setConfirmDelete(true)}>{t('common.delete')}</Button>} />
        </section>
        <p className="form-note">{t('privacy.securityNote')}</p>
      </div>
      <ConfirmDialog open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={() => void deleteAccount()} title={t('privacy.deleteAccount')} body={t('privacy.deleteConfirm')} confirmLabel={t('common.delete')} cancelLabel={t('common.cancel')} danger loading={busy === 'delete'} />
    </div>
  );
}

/* ================= Notifications settings ================= */
export function NotificationSettingsPage() {
  const { t } = useT();
  const navigate = useNavigate();
  const { settings, saveSettings } = useAuthStore();
  const patch = async (p: Parameters<typeof saveSettings>[0]) => { try { await saveSettings(p); } catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); } };
  if (!settings) return <div className="page-loader"><Spinner /></div>;
  return (
    <div className="page page-narrow">
      <SubHeader title={t('notifications.title')} subtitle={t('settings.notificationsDesc')} />
      <div className="card card-pad stack">
        <SettingRow icon={<MessageCircle size={18} />} title={t('notifications.message')} desc={t('settings.notificationsDesc')} right={<Toggle label={t('notifications.message')} checked={settings.notify_messages} onChange={(v) => void patch({ notify_messages: v })} />} />
        <hr className="divider" />
        <SettingRow icon={<UserPlus size={18} />} title={t('friends.requests')} desc={t('notifications.friendRequest')} right={<Toggle label={t('friends.requests')} checked={settings.notify_friend_requests} onChange={(v) => void patch({ notify_friend_requests: v })} />} />
        <hr className="divider" />
        <SettingRow icon={<Gamepad2 size={18} />} title={t('games.multiplayer')} desc={t('notifications.title')} right={<Toggle label={t('games.multiplayer')} checked={settings.notify_games} onChange={(v) => void patch({ notify_games: v })} />} />
        <hr className="divider" />
        <SettingRow icon={<Bell size={18} />} title={t('wellbeing.summary')} desc={t('wellbeing.summaryDesc')} right={<Toggle label={t('wellbeing.summary')} checked={settings.notification_summary} onChange={(v) => void patch({ notification_summary: v })} />} />
      </div>
      <div className="card card-pad" style={{ marginTop: 14 }}>
        <SettingRow icon={<BellRing size={18} />} title={t('notifications.title')} desc={t('notifications.emptyBody')} onClick={() => navigate('/notifications')} />
      </div>
    </div>
  );
}

/* ================= Wellbeing ================= */
function quietActive(settings: { quiet_hours_enabled: boolean; quiet_start: string; quiet_end: string }): boolean {
  if (!settings.quiet_hours_enabled) return false;
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = settings.quiet_start.split(':').map(Number);
  const [eh, em] = settings.quiet_end.split(':').map(Number);
  const start = sh * 60 + sm; const end = eh * 60 + em;
  return start <= end ? cur >= start && cur < end : cur >= start || cur < end;
}

export function WellbeingPage() {
  const { t } = useT();
  const { settings, saveSettings } = useAuthStore();
  const [sessionMin, setSessionMin] = useState(0);
  const [breakOpen, setBreakOpen] = useState(false);
  const started = useRef(Date.now());
  useEffect(() => {
    const sessionTimer = window.setInterval(() => setSessionMin(Math.floor((Date.now() - started.current) / 60000)), 30000);
    const onBreak = () => setBreakOpen(true);
    window.addEventListener('kazeternal:break-reminder', onBreak);
    return () => { window.clearInterval(sessionTimer); window.removeEventListener('kazeternal:break-reminder', onBreak); };
  }, []);
  const patch = async (p: Parameters<typeof saveSettings>[0]) => { try { await saveSettings(p); } catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); } };
  if (!settings) return <div className="page-loader"><Spinner /></div>;
  const quiet = quietActive(settings);
  return (
    <div className="page page-narrow">
      <SubHeader title={t('wellbeing.title')} subtitle={t('settings.wellbeingDesc')} />
      <div className="stack">
        {quiet && <div className="form-success"><MoonStar size={16} /> {t('wellbeing.quietActive')}</div>}
        <section className="card card-pad stack">
          <SettingRow icon={<MoonStar size={18} />} title={t('wellbeing.quietHours')} desc={t('wellbeing.quietDesc')} right={<Toggle label={t('wellbeing.quietHours')} checked={settings.quiet_hours_enabled} onChange={(v) => void patch({ quiet_hours_enabled: v })} />} />
          {settings.quiet_hours_enabled && (
            <div className="form-row">
              <label className="field"><span className="field-label">{t('wellbeing.from')}</span><input className="input" type="time" value={settings.quiet_start} onChange={(e) => void patch({ quiet_start: e.target.value })} /></label>
              <label className="field"><span className="field-label">{t('wellbeing.to')}</span><input className="input" type="time" value={settings.quiet_end} onChange={(e) => void patch({ quiet_end: e.target.value })} /></label>
            </div>
          )}
        </section>
        <section className="card card-pad stack">
          <SettingRow icon={<Clock3 size={18} />} title={t('wellbeing.breaks')} desc={t('wellbeing.breaksDesc')} right={<Toggle label={t('wellbeing.breaks')} checked={settings.break_reminders} onChange={(v) => void patch({ break_reminders: v })} />} />
          {settings.break_reminders && (
            <label className="field"><span className="field-label">{t('wellbeing.interval')}</span>
              <Select value={String(settings.break_interval_minutes)} onChange={(e) => void patch({ break_interval_minutes: Number(e.target.value) })}>
                {[15, 30, 45, 60, 90, 120].map((m) => <option key={m} value={m}>{t('wellbeing.minutes', { n: m })}</option>)}
              </Select>
            </label>
          )}
        </section>
        <section className="card card-pad stack">
          <SettingRow icon={<Eye size={18} />} title={t('wellbeing.reduced')} desc={t('wellbeing.reducedDesc')} right={<Toggle label={t('wellbeing.reduced')} checked={settings.reduced_distraction} onChange={(v) => void patch({ reduced_distraction: v })} />} />
          <hr className="divider" />
          <SettingRow icon={<Bell size={18} />} title={t('wellbeing.summary')} desc={t('wellbeing.summaryDesc')} right={<Toggle label={t('wellbeing.summary')} checked={settings.notification_summary} onChange={(v) => void patch({ notification_summary: v })} />} />
        </section>
        <section className="card card-pad session-card">
          <span className="empty-icon"><HeartHandshake size={22} /></span>
          <div>
            <b>{t('wellbeing.sessionTime', { min: sessionMin })}</b>
            <p className="small muted">{t('wellbeing.gentleNote')}</p>
          </div>
        </section>
      </div>
      <Modal open={breakOpen} onClose={() => setBreakOpen(false)} title={t('wellbeing.breaks')} size="sm" footer={<Button onClick={() => setBreakOpen(false)}>{t('wellbeing.breakDismiss')}</Button>}>
        <div className="empty compact"><span className="empty-icon"><HeartHandshake size={26} /></span><p>{t('wellbeing.breakTime')}</p></div>
      </Modal>
    </div>
  );
}

/* ================= Blocked users ================= */
export function BlockedUsersPage() {
  const { t } = useT();
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const userId = user?.id as string;
  const query = useQuery({
    queryKey: ['blocked-users', userId],
    queryFn: async () => {
      const { data, error } = await supabase.from('blocks').select('blocked_id, created_at').eq('blocker_id', userId).order('created_at', { ascending: false });
      if (error) throw error;
      const rows = (data ?? []) as { blocked_id: string; created_at: string }[];
      const profiles = await fetchProfilesByIds(rows.map((r) => r.blocked_id));
      const map = Object.fromEntries(profiles.map((p) => [p.id, p]));
      return rows.map((r) => ({ ...r, profile: map[r.blocked_id] as Profile | undefined }));
    },
    enabled: Boolean(userId),
  });
  const unblock = async (id: string) => {
    try {
      const { error } = await supabase.from('blocks').delete().match({ blocker_id: userId, blocked_id: id });
      if (error) throw error;
      toast(t('toast.unblocked'));
      await Promise.all([qc.invalidateQueries({ queryKey: ['blocked-users', userId] }), qc.invalidateQueries({ queryKey: ['blocked-ids', userId] })]);
    } catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
  };
  return (
    <div className="page page-narrow">
      <SubHeader title={t('profile.blockedUsers')} subtitle={t('privacy.title')} />
      {query.isLoading ? <div className="page-loader"><Spinner /></div> : query.isError ? <ErrorState message={t('errors.network')} onRetry={() => void query.refetch()} retryLabel={t('common.retry')} /> : (query.data ?? []).length === 0 ? (
        <EmptyState icon={<Ban size={25} />} title={t('privacy.noBlocked')} body={t('friends.blockConfirm', { name: '' }).replace(/\s*\{?name\}?\s*/, ' ').trim()} />
      ) : (
        <div className="stack-sm">
          {(query.data ?? []).map((row) => row.profile && (
            <div key={row.blocked_id} className="request-row card">
              <Avatar name={row.profile.display_name} src={row.profile.avatar_url} size={44} />
              <div className="grow"><b className="truncate" style={{ display: 'block' }}>{row.profile.display_name}</b><span className="small muted">@{row.profile.username}</span></div>
              <Button size="sm" variant="secondary" onClick={() => void unblock(row.blocked_id)}>{t('common.unblock')}</Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= Account ================= */
export function AccountPage() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const { profile, user, signOutOthers } = useAuthStore();
  const [busy, setBusy] = useState('');
  const sendReset = async () => {
    if (!user?.email) return;
    setBusy('reset');
    try {
      const redirect = isNative ? 'kazeternal://auth/callback?next=reset-password' : `${window.location.origin}/auth/callback?next=reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, { redirectTo: redirect });
      if (error) throw error;
      toast(t('account.emailSent'));
    } catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
    finally { setBusy(''); }
  };
  const signOutAll = async () => {
    setBusy('others');
    try { await signOutOthers(); toast(t('privacy.signedOutAll')); }
    catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
    finally { setBusy(''); }
  };
  return (
    <div className="page page-narrow">
      <SubHeader title={t('account.title')} subtitle={profile ? t('account.memberSince', { date: formatDate(profile.created_at, lang) }) : ''} />
      <div className="card card-pad stack">
        <div className="account-row"><span className="menu-icon"><Mail size={18} /></span><div className="grow"><b>{t('account.email')}</b><span className="small muted">{user?.email}</span></div><Badge tone="mint"><Check size={11} /> {t('common.saved')}</Badge></div>
        <hr className="divider" />
        <SettingRow icon={<LockKeyhole size={18} />} title={t('account.changePassword')} desc={t('account.changePasswordDesc')} right={<Button size="sm" variant="secondary" loading={busy === 'reset'} onClick={() => void sendReset()}>{t('account.sendLink')}</Button>} />
        <hr className="divider" />
        <SettingRow icon={<Smartphone size={18} />} title={t('account.sessions')} desc={t('account.sessionsDesc')} right={<Button size="sm" variant="secondary" loading={busy === 'others'} onClick={() => void signOutAll()}>{t('privacy.signOutAll')}</Button>} />
        <hr className="divider" />
        <SettingRow danger icon={<Trash2 size={18} />} title={t('account.delete')} desc={t('account.deleteDesc')} right={<Button size="sm" variant="danger" onClick={() => navigate('/settings/privacy')}>{t('account.goPrivacy')}</Button>} />
      </div>
      <p className="form-note" style={{ marginTop: 14 }}>{t('account.sessionNote')}</p>
    </div>
  );
}

/* ================= Notifications center ================= */
export function NotificationsPage() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id) as string;
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});

  const query = useQuery({
    queryKey: ['notifications', userId],
    queryFn: async () => {
      const { data, error } = await supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(80);
      if (error) throw error;
      return (data ?? []) as Notification[];
    },
    enabled: Boolean(userId),
  });

  useEffect(() => {
    if (!userId) return;
    const channel = uniqueChannel(`notifications-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, () => {
        void qc.invalidateQueries({ queryKey: ['notifications', userId] });
        void qc.invalidateQueries({ queryKey: ['notification-badge', userId] });
      }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [userId, qc]);

  const notifications = query.data ?? [];
  useEffect(() => {
    const ids = [...new Set(notifications.map((n) => String(n.data?.user_id || '')).filter(Boolean))].filter((id) => !profiles[id]);
    if (ids.length === 0) return;
    void fetchProfilesByIds(ids).then((list) => {
      setProfiles((prev) => ({ ...prev, ...Object.fromEntries(list.map((p) => [p.id, p])) }));
    }).catch(() => {});
  }, [notifications, profiles]);

  const markAll = async () => {
    try {
      const { error } = await supabase.rpc('mark_notifications_read');
      if (error) throw error;
      await Promise.all([qc.invalidateQueries({ queryKey: ['notifications', userId] }), qc.invalidateQueries({ queryKey: ['notification-badge', userId] })]);
      toast(t('common.saved'));
    } catch (err) { toast(getErrorMessage(err, t('errors.generic')), 'error'); }
  };

  const openNotification = async (n: Notification) => {
    if (!n.read_at) await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', n.id);
    void qc.invalidateQueries({ queryKey: ['notification-badge', userId] });
    if (n.data?.conversation_id) navigate(`/chats/${String(n.data.conversation_id)}`);
    else if (n.kind === 'friend_request' || n.kind === 'friend_accepted') navigate('/friends?tab=requests');
  };

  const iconFor = (kind: string) => kind === 'message' ? <MessageCircle size={17} /> : kind === 'friend_request' || kind === 'friend_accepted' ? <UserPlus size={17} /> : kind === 'group_added' || kind === 'group_joined' ? <Users size={17} /> : <Bell size={17} />;
  const renderText = (n: Notification) => {
    const actor = n.data?.user_id ? profiles[String(n.data.user_id)] : undefined;
    const name = actor?.display_name || n.title || '·';
    if (n.kind === 'friend_request') return { title: name, body: t('notifications.friendRequest') };
    if (n.kind === 'friend_accepted') return { title: name, body: t('notifications.friendAccepted') };
    if (n.kind === 'group_added') return { title: name, body: t('notifications.groupAdded') };
    if (n.kind === 'group_joined') return { title: name, body: t('notifications.groupJoined') };
    if (n.kind === 'message') return { title: name, body: n.body || t('notifications.message') };
    return { title: n.title || t('notifications.title'), body: n.body };
  };

  return (
    <div className="page page-narrow">
      <PageHeader title={t('notifications.title')} subtitle={t('notifications.emptyBody')} action={notifications.some((n) => !n.read_at) ? <Button size="sm" variant="secondary" icon={<Check size={15} />} onClick={() => void markAll()}>{t('notifications.markAll')}</Button> : undefined} />
      {query.isLoading ? <div className="page-loader"><Spinner /></div> : query.isError ? <ErrorState message={t('errors.network')} onRetry={() => void query.refetch()} retryLabel={t('common.retry')} /> : notifications.length === 0 ? (
        <EmptyState icon={<Bell size={25} />} title={t('notifications.empty')} body={t('notifications.emptyBody')} />
      ) : (
        <div className="notif-list card">
          {notifications.map((n) => {
            const text = renderText(n);
            return (
              <button key={n.id} type="button" className={cn('notif-row', !n.read_at && 'is-unread')} onClick={() => void openNotification(n)}>
                <span className={cn('notif-icon', `notif-${n.kind}`)}>{iconFor(n.kind)}</span>
                <span className="grow"><b>{text.title}</b><span className="notif-body">{text.body}</span><small>{timeAgo(n.created_at, lang)}</small></span>
                {!n.read_at && <i className="unread-pip" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
