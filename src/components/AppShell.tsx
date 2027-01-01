import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Gamepad2, House, MessageCircle, UserRound, Users, WifiOff } from 'lucide-react';
import { Brand } from './Brand';
import { Avatar } from './ui';
import { supabase, uniqueChannel } from '../lib/supabase';
import { useAuthStore } from '../stores/auth';
import { useUnreadTotal } from '../hooks/useChat';
import { useT } from '../i18n';
import { cn } from '../lib/utils';

function useBadgeCounts() {
  const userId = useAuthStore((s) => s.user?.id);
  const qc = useQueryClient();
  useEffect(() => {
    if (!userId) return;
    const channel = uniqueChannel(`badges-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, () => {
        void qc.invalidateQueries({ queryKey: ['notification-badge', userId] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_requests' }, () => {
        void qc.invalidateQueries({ queryKey: ['friend-request-badge', userId] });
      })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [userId, qc]);

  const notifications = useQuery({
    queryKey: ['notification-badge', userId],
    queryFn: async () => {
      const { count, error } = await supabase.from('notifications').select('id', { count: 'exact', head: true })
        .eq('user_id', userId as string).is('read_at', null);
      if (error) throw error;
      return count ?? 0;
    },
    enabled: Boolean(userId),
  });
  const requests = useQuery({
    queryKey: ['friend-request-badge', userId],
    queryFn: async () => {
      const { count, error } = await supabase.from('friend_requests').select('id', { count: 'exact', head: true })
        .eq('receiver_id', userId as string).eq('status', 'pending');
      if (error) throw error;
      return count ?? 0;
    },
    enabled: Boolean(userId),
  });
  return { notifications: notifications.data ?? 0, requests: requests.data ?? 0 };
}

export function AppShell() {
  const { t } = useT();
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, user, settings, signOut } = useAuthStore();
  const unread = useUnreadTotal();
  const { notifications, requests } = useBadgeCounts();
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const online = () => setOffline(false);
    const offlineHandler = () => setOffline(true);
    window.addEventListener('online', online);
    window.addEventListener('offline', offlineHandler);
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offlineHandler);
    };
  }, []);

  // Presence heartbeat, respecting the privacy setting
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const beat = async (online: boolean) => {
      try {
        if (!cancelled) await supabase.rpc('heartbeat_presence', { p_online: online });
      } catch { /* offline */ }
    };
    void beat(true);
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void beat(true);
    }, 25000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void beat(true);
      else void beat(false);
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', () => { void supabase.rpc('heartbeat_presence', { p_online: false }); });
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [user]);

  // Quiet hours / break reminder awareness
  useEffect(() => {
    if (!settings?.break_reminders) return;
    const ms = Math.max(15, settings.break_interval_minutes || 45) * 60000;
    const timer = window.setInterval(() => {
      window.dispatchEvent(new CustomEvent('kazeternal:break-reminder'));
    }, ms);
    return () => window.clearInterval(timer);
  }, [settings?.break_reminders, settings?.break_interval_minutes]);

  const navItems = [
    { to: '/', label: t('nav.home'), icon: House, end: true, count: 0 },
    { to: '/chats', label: t('nav.chats'), icon: MessageCircle, end: false, count: unread },
    { to: '/games', label: t('nav.games'), icon: Gamepad2, end: false, count: 0 },
    { to: '/friends', label: t('nav.friends'), icon: Users, end: false, count: requests },
    { to: '/profile', label: t('nav.profile'), icon: UserRound, end: false, count: 0 },
  ];

  return (
    <div className="shell">
      <aside className="side-rail">
        <button type="button" className="brand-button" onClick={() => navigate('/')} aria-label="Kazeternal home">
          <Brand size="sm" tagline />
        </button>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon, end, count }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => cn('side-link', isActive && 'is-active')}>
              <Icon size={19} strokeWidth={1.9} />
              <span>{label}</span>
              {to === '/chats' ? (unread > 0 && <span className="nav-unread-dot" aria-hidden="true" />) : count > 0 && <span className="nav-count">{count > 99 ? '99+' : count}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="side-spacer" />
        <button type="button" className="side-quote" onClick={() => navigate('/games')}>
          <b>风不止，爱不止</b>
          <span>{t('brand.meaning')}</span>
        </button>
        <button type="button" className="side-me" onClick={() => navigate('/profile')}>
          <Avatar name={profile?.display_name || 'K'} src={profile?.avatar_url} size={38} />
          <span className="grow">
            <b className="truncate" style={{ display: 'block' }}>{profile?.display_name || '…'}</b>
            <span className="truncate" style={{ display: 'block' }}>@{profile?.username || 'kazeternal'}</span>
          </span>
        </button>
      </aside>

      <div className="shell-main">
        <header className="mobile-top">
          <button type="button" className="brand-button" onClick={() => navigate('/')} aria-label="Kazeternal home">
            <Brand size="sm" />
          </button>
          <div className="mobile-actions">
            <button type="button" className="icon-btn icon-btn-md mobile-bell" aria-label={t('notifications.title')} onClick={() => navigate('/notifications')}>
              <Bell size={20} strokeWidth={1.9} />
              {notifications > 0 && <i className="dot-badge" />}
            </button>
            <button type="button" className="avatar-button" onClick={() => navigate('/profile')} aria-label={t('nav.profile')}>
              <Avatar name={profile?.display_name || 'K'} src={profile?.avatar_url} size={34} />
            </button>
          </div>
        </header>
        {offline && (
          <div className="offline-banner" role="status">
            <WifiOff size={15} /> <span>{t('errors.message')}</span>
          </div>
        )}
        <Outlet />
      </div>

      <nav className="bottom-nav" aria-label="Main navigation">
        {navItems.map(({ to, label, icon: Icon, end, count }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => cn('bottom-link', isActive && 'is-active')}>
            <Icon size={21} strokeWidth={1.9} />
            <span>{label}</span>
            {to === '/chats' ? (unread > 0 && <span className="nav-unread-dot" aria-hidden="true" />) : count > 0 && <span className="nav-count">{count > 99 ? '99+' : count}</span>}
          </NavLink>
        ))}
      </nav>
      <span className="sr-only" aria-live="polite">{location.pathname} · {profile?.display_name} · {settings?.language}</span>
    </div>
  );
}
