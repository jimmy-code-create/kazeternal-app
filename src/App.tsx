import { useEffect } from 'react';
import {
  BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigate,
} from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard, KeyboardResize } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';
import { Brand } from './components/Brand';
import { AppShell } from './components/AppShell';
import { useAuthStore } from './stores/auth';
import { toast } from './stores/ui';
import { supabase, isNative } from './lib/supabase';
import { getErrorMessage } from './lib/utils';
import { needsOnboarding } from './lib/onboarding';
import { OnboardingPage } from './features/onboarding/OnboardingPage';
import {
  AuthCallbackPage, ForgotPasswordPage, LoginPage, ResetPasswordPage, SignupPage, VerifyEmailPage, WelcomePage,
} from './features/auth/AuthPages';
import { HomeScreen } from './features/home/HomeScreen';
import { ChatsScreen } from './features/chats/ChatsScreen';
import { ChatRoomPage } from './features/chats/ChatRoom';
import { FriendsScreen } from './features/friends/FriendsScreen';
import { ProfileScreen, EditProfilePage } from './features/profile/ProfileScreen';
import { GamesScreen, GameDetailPage, GameRoomPage } from './features/games/GamesPages';
import {
  AccountPage, BlockedUsersPage, LanguagePage, NotificationSettingsPage, NotificationsPage, PrivacyPage, SettingsScreen,
  ThemePage, WellbeingPage,
} from './features/settings/SettingsPages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 15_000, retry: 1, refetchOnWindowFocus: false },
  },
});

function BootScreen() {
  return (
    <div className="boot-screen">
      <Brand size="lg" stacked tagline />
      <div className="boot-dots"><i /><i /><i /></div>
    </div>
  );
}

function ProtectedRoute() {
  const { user, initialized } = useAuthStore();
  const location = useLocation();
  if (!initialized) return <BootScreen />;
  if (!user) return <Navigate to="/welcome" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}

function OnboardingGate() {
  const { profile, loadingProfile } = useAuthStore();
  if (!profile && loadingProfile) return <BootScreen />;
  if (needsOnboarding(profile)) return <OnboardingPage />;
  return <Outlet />;
}

function GuestOnly() {
  const { user, initialized } = useAuthStore();
  if (!initialized) return <BootScreen />;
  if (user) return <Navigate to="/" replace />;
  return <Outlet />;
}

function CatchAll() {
  const { user, initialized } = useAuthStore();
  if (!initialized) return <BootScreen />;
  return <Navigate to={user ? '/' : '/welcome'} replace />;
}

/** Native shell behavior: status bar, keyboard, splash, and kazeternal:// deep links. */
function NativeBridge() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isNative) return;
    void StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    void Keyboard.setResizeMode({ mode: KeyboardResize.Body }).catch(() => {});
    const timer = window.setTimeout(() => { void SplashScreen.hide().catch(() => {}); }, 350);

    const syncBar = () => {
      const dark = document.documentElement.dataset.theme !== 'light';
      void StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
      void StatusBar.setBackgroundColor({ color: dark ? '#111216' : '#F7F7F9' }).catch(() => {});
    };
    syncBar();
    const obs = new MutationObserver(syncBar);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const handleDeepLink = async (rawUrl: string) => {
      try {
        const parsed = new URL(rawUrl);
        const code = parsed.searchParams.get('code');
        const next = parsed.searchParams.get('next');
        const hash = new URLSearchParams(parsed.hash.replace(/^#/, ''));
        const accessToken = hash.get('access_token');
        const refreshToken = hash.get('refresh_token');
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) { toast(getErrorMessage(error), 'error'); navigate('/login', { replace: true }); return; }
        } else if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
          if (error) { toast(getErrorMessage(error), 'error'); navigate('/login', { replace: true }); return; }
        } else {
          toast(getErrorMessage('Invalid link'), 'error');
          return;
        }
        navigate(next === 'reset-password' ? '/reset-password' : '/', { replace: true });
      } catch {
        navigate('/login', { replace: true });
      }
    };

    const sub = CapApp.addListener('appUrlOpen', ({ url }) => { void handleDeepLink(url); });
    if (Capacitor.getPlatform() === 'android') {
      void CapApp.getLaunchUrl().then((res) => { if (res?.url) void handleDeepLink(res.url); });
    }
    return () => {
      window.clearTimeout(timer);
      obs.disconnect();
      void sub.then((s) => s.remove());
    };
  }, [navigate]);

  return null;
}

function AppRoutes() {
  return (
    <>
      <NativeBridge />
      <Routes>
        <Route element={<GuestOnly />}>
          <Route path="/welcome" element={<WelcomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<OnboardingGate />}>
            <Route element={<AppShell />}>
              <Route index element={<HomeScreen />} />
              <Route path="/chats" element={<ChatsScreen />} />
              <Route path="/friends" element={<FriendsScreen />} />
              <Route path="/games" element={<GamesScreen />} />
              <Route path="/games/room/:roomId" element={<GameRoomPage />} />
              <Route path="/games/:key" element={<GameDetailPage />} />
              <Route path="/profile" element={<ProfileScreen />} />
              <Route path="/profile/edit" element={<EditProfilePage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/settings" element={<SettingsScreen />} />
              <Route path="/settings/theme" element={<ThemePage />} />
              <Route path="/settings/language" element={<LanguagePage />} />
              <Route path="/settings/privacy" element={<PrivacyPage />} />
              <Route path="/settings/notifications" element={<NotificationSettingsPage />} />
              <Route path="/settings/wellbeing" element={<WellbeingPage />} />
              <Route path="/settings/blocked" element={<BlockedUsersPage />} />
              <Route path="/settings/account" element={<AccountPage />} />
            </Route>
            <Route path="/chats/:id" element={<ChatRoomPage />} />
          </Route>
        </Route>

        <Route path="*" element={<CatchAll />} />
      </Routes>
    </>
  );
}

export default function App() {
  const init = useAuthStore((s) => s.init);
  useEffect(() => {
    void init();
  }, [init]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
