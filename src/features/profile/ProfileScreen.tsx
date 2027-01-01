import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Bell, BellRing, Camera, ChevronRight, Globe2, Heart, Languages, LockKeyhole, LogOut, MoonStar,
  Pencil, ShieldCheck, Sparkles, UserRound, Users, Gamepad2, MessageCircleHeart, ImagePlus, Check,
} from 'lucide-react';
import { Avatar, Button, ConfirmDialog, EmptyState, FieldShell, Input, PageHeader, PageLoader, Spinner, Textarea } from '../../components/ui';
import { Brand } from '../../components/Brand';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../stores/auth';
import { useT } from '../../i18n';
import { toast } from '../../stores/ui';
import { formatDate, getErrorMessage } from '../../lib/utils';
import { uploadMedia } from '../../lib/upload';
import { useConversations } from '../../hooks/useChat';
import { getFriendIds } from '../../services/chat';
import { isAnniversaryDateValid } from '../../lib/onboarding';

export function ProfileScreen() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const { profile, user, signOut, loadingProfile, refresh } = useAuthStore();
  const userId = user?.id as string;
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const friendQuery = useQuery({ queryKey: ['friend-ids', userId], queryFn: () => getFriendIds(userId), enabled: Boolean(userId) });
  const { data: conversations } = useConversations();
  const gamesQuery = useQuery({
    queryKey: ['profile-game-count', userId],
    queryFn: async () => {
      const { data, error } = await supabase.from('game_rooms').select('id, game_players!inner(user_id)')
        .eq('status', 'finished').eq('game_players.user_id', userId);
      if (error) throw error;
      return (data ?? []).length;
    },
    enabled: Boolean(userId),
  });

  const circles = (conversations ?? []).filter((c) => c.kind === 'group').length;
  const friendCount = friendQuery.data?.length ?? 0;

  const doSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      navigate('/login', { replace: true });
    } finally {
      setSigningOut(false);
      setConfirmSignOut(false);
    }
  };

  const menuGroups = [
    {
      title: t('settings.preferences'),
      items: [
        { icon: Pencil, label: t('profile.edit'), desc: t('profile.bio'), to: '/profile/edit' },
        { icon: LockKeyhole, label: t('privacy.title'), desc: t('settings.privacyDesc'), to: '/settings/privacy' },
        { icon: BellRing, label: t('notifications.title'), desc: t('settings.notificationsDesc'), to: '/settings/notifications' },
        { icon: MoonStar, label: t('wellbeing.title'), desc: t('settings.wellbeingDesc'), to: '/settings/wellbeing' },
      ],
    },
    {
      title: t('profile.account'),
      items: [
        { icon: Languages, label: t('profile.language'), desc: t('settings.languageDesc'), to: '/settings/language' },
        { icon: Sparkles, label: t('profile.theme'), desc: t('settings.themeDesc'), to: '/settings/theme' },
        { icon: UserRound, label: t('account.title'), desc: t('settings.accountDesc'), to: '/settings/account' },
      ],
    },
  ];

  return (
    <div className="page page-mid">
      <PageHeader title={t('profile.title')} subtitle={t('brand.tagline')} />
      {!profile ? (
        <section className="card card-pad profile-state-card">
          {loadingProfile ? <PageLoader label={t('profile.loading')} /> : (
            <EmptyState
              compact
              icon={<UserRound size={26} />}
              title={t('profile.emptyTitle')}
              body={t('profile.emptyBody')}
              action={<Button size="sm" variant="secondary" onClick={() => { if (userId) void refresh(); else navigate('/login'); }}>{t('common.retry')}</Button>}
            />
          )}
        </section>
      ) : (
        <section className="profile-hero card">
          <div className="profile-cover">
            <span className="profile-cover-e">e</span>
            <span className="profile-cover-mark">KAZE + ETERNAL</span>
          </div>
          <div className="profile-main">
            <div className="profile-avatar">
              <Avatar name={profile.display_name} src={profile.avatar_url} size={94} />
            </div>
            <div className="profile-title-row">
              <div className="grow">
                <h2>{profile.display_name}</h2>
                <span className="profile-handle">@{profile.username}</span>
              </div>
              <Button variant="secondary" icon={<Pencil size={15} />} onClick={() => navigate('/profile/edit')}>{t('profile.edit')}</Button>
            </div>
            {profile.status_text && <div className="status-chip"><span className="status-dot" />{profile.status_text}</div>}
            {profile.bio ? <p className="profile-bio">{profile.bio}</p> : (
              <div className="profile-bio-empty">
                <p>{t('profile.noBio')}</p>
                <button type="button" className="text-link" onClick={() => navigate('/profile/edit')}>{t('profile.addBio')}</button>
              </div>
            )}
            <span className="small faint">{t('profile.joined', { date: formatDate(profile.created_at, lang) })}</span>
          </div>
          <div className="stats-row">
            <div className="stat-card"><Users size={17} /><b>{friendCount}</b><span>{t('profile.friendCount')}</span></div>
            <div className="stat-card"><MessageCircleHeart size={17} /><b>{circles}</b><span>{t('profile.circleCount')}</span></div>
            <div className="stat-card"><Gamepad2 size={17} /><b>{gamesQuery.data ?? 0}</b><span>{t('profile.gameCount')}</span></div>
          </div>
        </section>
      )}

      <div className="profile-menu">
        {menuGroups.map((group) => (
          <section key={group.title} className="menu-section">
            <h3 className="menu-heading">{group.title}</h3>
            <div className="menu-list card">
              {group.items.map((item, idx) => (
                <button key={item.to} type="button" className={`menu-item ${idx > 0 ? 'has-border' : ''}`} onClick={() => navigate(item.to)}>
                  <span className="menu-icon"><item.icon size={18} /></span>
                  <span className="grow"><b>{item.label}</b><small>{item.desc}</small></span>
                  <ChevronRight size={17} className="faint" />
                </button>
              ))}
            </div>
          </section>
        ))}
        <section className="menu-section">
          <div className="menu-list card">
            <button type="button" className="menu-item" onClick={() => navigate('/settings/blocked')}>
              <span className="menu-icon"><ShieldCheck size={18} /></span>
              <span className="grow"><b>{t('profile.blockedUsers')}</b><small>{t('privacy.title')}</small></span>
              <ChevronRight size={17} className="faint" />
            </button>
            <button type="button" className="menu-item has-border" onClick={() => navigate('/notifications')}>
              <span className="menu-icon"><Bell size={18} /></span>
              <span className="grow"><b>{t('notifications.title')}</b><small>{t('notifications.emptyBody')}</small></span>
              <ChevronRight size={17} className="faint" />
            </button>
          </div>
        </section>
        <Button variant="ghost" icon={<LogOut size={17} />} onClick={() => setConfirmSignOut(true)} className="signout-btn">{t('auth.signOut')}</Button>
        <div className="profile-brand-foot">
          <Brand size="sm" tagline />
          <span className="small faint">Kazeternal · v1.0.3</span>
        </div>
      </div>

      <ConfirmDialog
        open={confirmSignOut} onClose={() => setConfirmSignOut(false)} onConfirm={() => void doSignOut()}
        title={t('auth.signOut')} body={t('settings.signOutConfirm')} confirmLabel={t('auth.signOut')} cancelLabel={t('common.cancel')} loading={signingOut} danger
      />
    </div>
  );
}

export function EditProfilePage() {
  const { t } = useT();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { profile, saveProfile } = useAuthStore();
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [status, setStatus] = useState(profile?.status_text ?? '');
  const [anniversaryDate, setAnniversaryDate] = useState(profile?.anniversary_date ?? '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const pickAvatar = async (file: File | undefined) => {
    if (!file || !profile) return;
    if (!file.type.startsWith('image/')) { toast(t('errors.upload'), 'error'); return; }
    setUploading(true); setError('');
    try {
      const url = await uploadMedia(file, profile.id, 'avatars', file.name);
      setAvatarUrl(url);
    } catch (err) {
      toast(getErrorMessage(err, t('errors.upload')), 'error');
    } finally { setUploading(false); }
  };

  const submit = async () => {
    setError('');
    if (!profile) return;
    const cleanUsername = username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) { setError(t('errors.username')); return; }
    if (!displayName.trim()) { setError(t('errors.required')); return; }
    if (bio.length > 160) { setError(t('errors.bioLong')); return; }
    if (status.length > 60) { setError(t('errors.required')); return; }
    const cleanAnniversary = anniversaryDate.trim();
    if (cleanAnniversary && !isAnniversaryDateValid(cleanAnniversary)) { setError(t('onboarding.invalidDate')); return; }
    setSaving(true);
    try {
      await saveProfile({ username: cleanUsername, display_name: displayName.trim(), bio: bio.trim(), status_text: status.trim(), avatar_url: avatarUrl || null });
      if ((profile.anniversary_date ?? '') !== cleanAnniversary) {
        const nextAnniversary = cleanAnniversary || null;
        const { error: dateError } = await supabase.from('profiles').update({ anniversary_date: nextAnniversary }).eq('id', profile.id);
        if (dateError) throw dateError;
        useAuthStore.setState((state) => ({ profile: state.profile ? { ...state.profile, anniversary_date: nextAnniversary } : state.profile }));
      }
      await qc.invalidateQueries({ queryKey: ['conversations'] });
      toast(t('toast.profileSaved'));
      navigate('/profile');
    } catch (err) {
      const msg = getErrorMessage(err, t('errors.generic'));
      setError(/taken|duplicate/i.test(msg) ? t('errors.usernameTaken') : msg);
    } finally { setSaving(false); }
  };

  return (
    <div className="page page-narrow">
      <button type="button" className="text-link back-link" onClick={() => navigate('/profile')}><ArrowLeft size={16} /> {t('profile.title')}</button>
      <PageHeader title={t('profile.edit')} subtitle={t('brand.meaning')} />
      <div className="card card-pad stack">
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="avatar-edit-row">
          <div className="avatar-edit-wrap">
            <Avatar name={displayName || profile?.display_name || 'K'} src={avatarUrl || null} size={88} />
            <button type="button" className="avatar-edit-btn" onClick={() => fileRef.current?.click()} aria-label={t('profile.changeAvatar')} disabled={uploading}>
              {uploading ? <Spinner size={15} /> : <Camera size={16} />}
            </button>
          </div>
          <div className="grow">
            <Button variant="secondary" size="sm" icon={<ImagePlus size={15} />} loading={uploading} onClick={() => fileRef.current?.click()}>{t('profile.changeAvatar')}</Button>
            <p className="small faint" style={{ marginTop: 6 }}>{t('profile.avatarHint')}</p>
          </div>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => { void pickAvatar(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        <hr className="divider" />
        <div className="form-row">
          <FieldShell label={t('auth.displayName')}>
            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={40} />
          </FieldShell>
          <FieldShell label={t('auth.username')} hint={t('auth.usernameHint')}>
            <Input value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} maxLength={20} />
          </FieldShell>
        </div>
        <FieldShell label={t('onboarding.dateLabel')} hint={t('onboarding.dateHint')} optional={t('common.optional')}>
          <Input type="date" value={anniversaryDate} max={`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`} min="1900-01-01" onChange={(e) => setAnniversaryDate(e.target.value)} />
        </FieldShell>
        <FieldShell label={t('profile.status')} optional={t('common.optional')}>
          <Input value={status} onChange={(e) => setStatus(e.target.value)} maxLength={60} placeholder={t('common.online')} />
        </FieldShell>
        <FieldShell label={t('profile.bio')} optional={`${bio.length}/160`}>
          <Textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={160} placeholder={t('profile.noBio')} />
        </FieldShell>
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 4 }}>
          <Button variant="ghost" onClick={() => navigate('/profile')}>{t('common.cancel')}</Button>
          <Button loading={saving} icon={<Check size={16} />} onClick={() => void submit()}>{t('common.save')}</Button>
        </div>
      </div>
    </div>
  );
}
