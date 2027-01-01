import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, HeartHandshake, LogIn, Mail, MessageCircleHeart, RotateCw, ShieldCheck, Sparkles, Wind,
} from 'lucide-react';
import { Brand, LogoMark } from '../../components/Brand';
import { Button, FieldShell, Input } from '../../components/ui';
import { supabase, AUTH_REDIRECT } from '../../lib/supabase';
import { useAuthStore } from '../../stores/auth';
import { LANGUAGES, useLangStore, useT } from '../../i18n';
import { MIN_PASSWORD_LENGTH, authCopy, rawAuthMessage, resolveAuthError, type ResolvedAuthError } from '../../lib/authErrors';

export function LanguageSelect({ className }: { className?: string }) {
  const { lang } = useT();
  const setLang = useLangStore((s) => s.setLang);
  return (
    <select
      className={`lang-select ${className || ''}`}
      aria-label="Language"
      value={lang}
      onChange={(e) => setLang(e.target.value)}
    >
      {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
    </select>
  );
}

function AuthArt() {
  const { t } = useT();
  return (
    <div className="auth-art">
      <Brand size="md" tagline />
      <div className="auth-art-copy">
        <span className="eyebrow">KAZE + ETERNAL</span>
        <h1>{t('auth.welcomeTitle').split('.')[0]}. <em>{t('auth.welcomeTitle').includes('.') ? t('auth.welcomeTitle').split('.').slice(1).join('.').trim() : t('brand.tagline')}</em></h1>
        <p>{t('auth.welcomeBody')}</p>
      </div>
      <div className="auth-art-features">
        <div className="auth-art-feature">
          <span className="f-icon"><Wind size={18} /></span>
          <div><strong>{t('auth.feature1Title')}</strong><span>{t('auth.feature1Body')}</span></div>
        </div>
        <div className="auth-art-feature">
          <span className="f-icon"><HeartHandshake size={18} /></span>
          <div><strong>{t('auth.feature2Title')}</strong><span>{t('auth.feature2Body')}</span></div>
        </div>
        <div className="auth-art-feature">
          <span className="f-icon"><Sparkles size={18} /></span>
          <div><strong>{t('auth.feature3Title')}</strong><span>{t('auth.feature3Body')}</span></div>
        </div>
      </div>
      <div className="auth-art-foot">风不止，爱不止</div>
    </div>
  );
}

function AuthShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="auth-page">
      <AuthArt />
      <main className="auth-panel">
        <div className={`auth-card ${wide ? 'auth-card-wide' : ''}`}>
          {children}
        </div>
      </main>
    </div>
  );
}

function MobileBrandRow() {
  return (
    <div className="auth-mobile-row">
      <div className="auth-mobile-brand"><Brand size="sm" tagline /></div>
      <LanguageSelect />
    </div>
  );
}

function AuthErrorBanner({ error, busy, onRetry, retryLabel, action }: {
  error: ResolvedAuthError;
  busy: boolean;
  onRetry: () => void;
  retryLabel: string;
  action?: ReactNode;
}) {
  return (
    <div className="form-error" role="alert" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
      <span>{error.message}</span>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {action ?? (
          <Button type="button" size="sm" variant="secondary" icon={<RotateCw size={14} />} loading={busy} disabled={busy} onClick={onRetry}>
            {retryLabel}
          </Button>
        )}
      </div>
    </div>
  );
}

export function WelcomePage() {
  const { t } = useT();
  const navigate = useNavigate();
  return (
    <div className="welcome-page">
      <header className="welcome-top">
        <Brand size="md" />
        <div className="row">
          <LanguageSelect />
          <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>{t('auth.signIn')}</Button>
        </div>
      </header>
      <main className="welcome-body">
        <section className="welcome-copy">
          <span className="welcome-tagline">{t('brand.tagline')}</span>
          <span className="eyebrow">KAZE + ETERNAL</span>
          <h1>{t('auth.welcomeTitle').split('.')[0]}. <em>{t('auth.welcomeTitle').includes('.') ? t('auth.welcomeTitle').split('.').slice(1).join('.').trim() : 'Love, carried by the wind.'}</em></h1>
          <p>{t('auth.welcomeBody')}</p>
          <div className="welcome-actions">
            <Button size="lg" icon={<Sparkles size={18} />} onClick={() => navigate('/signup')}>{t('auth.getStarted')}</Button>
            <Button size="lg" variant="secondary" onClick={() => navigate('/login')}>{t('auth.haveAccountLogin')}</Button>
          </div>
          <div className="welcome-feature-row">
            <div className="welcome-feature">
              <span className="f-icon"><Wind size={16} /></span>
              <b>{t('auth.feature1Title')}</b>
              <span>{t('auth.feature1Body')}</span>
            </div>
            <div className="welcome-feature">
              <span className="f-icon"><MessageCircleHeart size={16} /></span>
              <b>{t('auth.feature3Title')}</b>
              <span>{t('auth.feature3Body')}</span>
            </div>
            <div className="welcome-feature">
              <span className="f-icon"><ShieldCheck size={16} /></span>
              <b>{t('brand.sharedE').split('.')[0]}</b>
              <span>{t('auth.privacyNote')}</span>
            </div>
          </div>
          <p className="welcome-note">{t('brand.sharedE')}</p>
        </section>
        <section className="welcome-visual" aria-hidden="true">
          <div className="wind-orbit"><i /><i /><i /></div>
          <div className="welcome-card">
            <div className="welcome-card-top">
              <span className="w-mark">e</span>
              <LogoMark size={50} />
            </div>
            <h3>{t('brand.tagline')}</h3>
            <p>{t('brand.meaning')}</p>
            <div className="welcome-mini">
              <span className="mini-ic"><HeartHandshake size={16} /></span>
              <div><b>{t('auth.feature2Title')}</b><span>{t('auth.feature2Body')}</span></div>
            </div>
          </div>
        </section>
      </main>
      <footer className="welcome-foot">
        <span className="meaning">风不止，爱不止 · {t('brand.meaning')}</span>
        <span>Kazeternal · v1.0.1</span>
      </footer>
    </div>
  );
}

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});
type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { t, lang } = useT();
  const copy = authCopy(lang);
  const navigate = useNavigate();
  const location = useLocation();
  const signIn = useAuthStore((s) => s.signIn);
  const [error, setError] = useState<ResolvedAuthError | null>(null);
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const { register, handleSubmit, getValues, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: (location.state as { email?: string } | null)?.email || '', password: '' },
  });

  const onSubmit = async (values: LoginForm) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      await signIn(values.email, values.password);
      navigate('/', { replace: true });
    } catch (err) {
      const resolved = resolveAuthError(err, lang);
      if (resolved.kind === 'emailNotConfirmed') {
        navigate(`/verify-email?email=${encodeURIComponent(values.email)}`);
        return;
      }
      setError(resolved);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <MobileBrandRow />
      <div className="auth-head">
        <h1>{t('auth.loginTitle')}</h1>
        <p>{t('auth.loginSubtitle')}</p>
      </div>
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {error && <AuthErrorBanner error={error} busy={busy} retryLabel={copy.retry} onRetry={() => { void handleSubmit(onSubmit)(); }} />}
        <FieldShell label={t('auth.email')} error={errors.email ? t('errors.email') : undefined}>
          <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
        </FieldShell>
        <FieldShell label={t('auth.password')} error={errors.password ? t('errors.required') : undefined}>
          <div className="input-group">
            <Input type={showPw ? 'text' : 'password'} autoComplete="current-password" placeholder="••••••••" style={{ paddingLeft: 15, paddingRight: 44 }} {...register('password')} />
            <button type="button" className="auth-password-toggle" style={{ position: 'absolute', right: 4 }} aria-label={showPw ? 'Hide password' : 'Show password'} onClick={() => setShowPw((v) => !v)}>
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </FieldShell>
        <div className="auth-links">
          <span />
          <Link className="text-link" to="/forgot-password" state={{ email: getValues('email') }}>{t('auth.forgot')}</Link>
        </div>
        <Button type="submit" size="lg" full loading={busy} disabled={busy} icon={<ArrowRight size={18} />}>{t('auth.signIn')}</Button>
      </form>
      <div className="auth-foot">
        {t('auth.noAccount')} <Link className="text-link" to="/signup">{t('auth.signUp')}</Link>
      </div>
      <p className="auth-note">{t('auth.privacyNote')}</p>
    </AuthShell>
  );
}

const signupSchema = z.object({
  displayName: z.string().trim().min(1, 'required').max(40),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,20}$/, 'username'),
  email: z.string().trim().email(),
  password: z.string().min(MIN_PASSWORD_LENGTH, 'password').max(72),
});
type SignupForm = z.infer<typeof signupSchema>;
export function SignupPage() {
  const { t, lang } = useT();
  const copy = authCopy(lang);
  const navigate = useNavigate();
  const signUp = useAuthStore((s) => s.signUp);
  const [error, setError] = useState<ResolvedAuthError | null>(null);
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const { register, handleSubmit, getValues, formState: { errors } } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: { displayName: '', username: '', email: '', password: '' },
  });

  const onSubmit = async (values: SignupForm) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const { data: available, error: rpcError } = await supabase.rpc('username_available', { p_username: values.username });
      if (rpcError) throw rpcError;
      if (!available) { setError({ kind: 'usernameTaken', message: copy.usernameTaken }); return; }
      const result = await signUp({ ...values, language: lang });
      if (result.needsVerification) {
        navigate(`/verify-email?email=${encodeURIComponent(values.email)}`, { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(resolveAuthError(err, lang));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <AuthShell wide>
      <MobileBrandRow />
      <div className="auth-head">
        <h1>{t('auth.signUpTitle')}</h1>
        <p>{t('auth.signUpSubtitle')}</p>
      </div>
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {error && (
          <AuthErrorBanner
            error={error}
            busy={busy}
            retryLabel={copy.retry}
            onRetry={() => { void handleSubmit(onSubmit)(); }}
            action={error.kind === 'emailInUse' ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                icon={<LogIn size={14} />}
                onClick={() => navigate('/login', { state: { email: getValues('email') } })}
              >
                {copy.signInInstead}
              </Button>
            ) : undefined}
          />
        )}
        <div className="form-row">
          <FieldShell label={t('auth.displayName')} error={errors.displayName ? t('errors.required') : undefined}>
            <Input autoComplete="name" placeholder={t('auth.displayName')} maxLength={40} {...register('displayName')} />
          </FieldShell>
          <FieldShell label={t('auth.username')} error={errors.username ? t('errors.username') : undefined}>
            <Input autoComplete="username" placeholder="kaze_lover" maxLength={20} {...register('username')} />
          </FieldShell>
        </div>
        <span className="field-hint" style={{ marginTop: -8 }}>{t('auth.usernameHint')}</span>
        <FieldShell label={t('auth.email')} error={errors.email ? t('errors.email') : undefined}>
          <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
        </FieldShell>
        <FieldShell label={t('auth.password')} hint={copy.passwordHint} error={errors.password ? copy.passwordTooShort : undefined}>
          <div className="input-group">
            <Input type={showPw ? 'text' : 'password'} autoComplete="new-password" placeholder="••••••••" style={{ paddingLeft: 15, paddingRight: 44 }} {...register('password')} />
            <button type="button" className="auth-password-toggle" style={{ position: 'absolute', right: 4 }} aria-label={showPw ? 'Hide password' : 'Show password'} onClick={() => setShowPw((v) => !v)}>
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </FieldShell>
        <Button type="submit" size="lg" full loading={busy} disabled={busy} icon={<Sparkles size={18} />}>{t('auth.signUp')}</Button>
      </form>
      <div className="auth-foot">
        {t('auth.haveAccount')} <Link className="text-link" to="/login">{t('auth.signIn')}</Link>
      </div>
      <p className="auth-note">{t('auth.privacyNote')}</p>
    </AuthShell>
  );
}

const emailSchema = z.object({ email: z.string().trim().email() });
type EmailForm = z.infer<typeof emailSchema>;

export function ForgotPasswordPage() {
  const { t, lang } = useT();
  const copy = authCopy(lang);
  const navigate = useNavigate();
  const location = useLocation();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<ResolvedAuthError | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const { register, handleSubmit, formState: { errors } } = useForm<EmailForm>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: (location.state as { email?: string } | null)?.email || '' },
  });

  const onSubmit = async (values: EmailForm) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(values.email.trim().toLowerCase(), {
        redirectTo: `${AUTH_REDIRECT}?next=reset-password`,
      });
      if (resetError) throw resetError;
      setSent(true);
    } catch (err) {
      setError(resolveAuthError(err, lang));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <MobileBrandRow />
      {sent ? (
        <div className="auth-success">
          <span className="auth-big-icon"><Mail size={26} /></span>
          <div className="auth-head">
            <h1>{t('auth.verifyTitle')}</h1>
            <p>{t('auth.resetSent')}</p>
          </div>
          <Button size="lg" full onClick={() => navigate('/login')}>{t('auth.backToLogin')}</Button>
        </div>
      ) : (
        <>
          <button type="button" className="text-link" onClick={() => navigate('/login')}><ArrowLeft size={15} /> {t('auth.backToLogin')}</button>
          <div className="auth-head">
            <h1>{t('auth.resetTitle')}</h1>
            <p>{t('auth.resetSubtitle')}</p>
          </div>
          <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            {error && <AuthErrorBanner error={error} busy={busy} retryLabel={copy.retry} onRetry={() => { void handleSubmit(onSubmit)(); }} />}
            <FieldShell label={t('auth.email')} error={errors.email ? t('errors.email') : undefined}>
              <Input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
            </FieldShell>
            <Button type="submit" size="lg" full loading={busy} disabled={busy} icon={<Mail size={18} />}>{t('auth.sendReset')}</Button>
          </form>
        </>
      )}
    </AuthShell>
  );
}

const resetSchema = z.object({
  password: z.string().min(MIN_PASSWORD_LENGTH, 'password').max(72),
  confirm: z.string().min(1, 'required'),
}).refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'match' });
type ResetForm = z.infer<typeof resetSchema>;

export function ResetPasswordPage() {
  const { t, lang } = useT();
  const copy = authCopy(lang);
  const navigate = useNavigate();
  const [error, setError] = useState<ResolvedAuthError | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const { register, handleSubmit, formState: { errors } } = useForm<ResetForm>({
    resolver: zodResolver(resetSchema), defaultValues: { password: '', confirm: '' },
  });

  const onSubmit = async (values: ResetForm) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password: values.password });
      if (updateError) throw updateError;
      setDone(true);
    } catch (err) {
      const resolved = resolveAuthError(err, lang);
      const raw = rawAuthMessage(err);
      if (/session|missing|expired/i.test(raw)) setError({ kind: 'generic', message: t('auth.invalidReset') });
      else setError(resolved);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <MobileBrandRow />
      {done ? (
        <div className="auth-success">
          <span className="auth-big-icon"><CheckCircle2 size={26} /></span>
          <div className="auth-head">
            <h1>{t('auth.passwordUpdated')}</h1>
            <p>{t('brand.meaning')}</p>
          </div>
          <Button size="lg" full onClick={() => navigate('/', { replace: true })}>{t('auth.continue')}</Button>
        </div>
      ) : (
        <>
          <div className="auth-head">
            <h1>{t('auth.resetTitle')}</h1>
            <p>{t('auth.resetSubtitle')}</p>
          </div>
          <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            {error && <AuthErrorBanner error={error} busy={busy} retryLabel={copy.retry} onRetry={() => { void handleSubmit(onSubmit)(); }} />}
            <FieldShell label={t('auth.newPassword')} hint={copy.passwordHint} error={errors.password ? copy.passwordTooShort : undefined}>
              <Input type="password" autoComplete="new-password" placeholder="••••••••" {...register('password')} />
            </FieldShell>
            <FieldShell label={t('auth.password')} error={errors.confirm ? t('errors.passwordsMismatch') : undefined}>
              <Input type="password" autoComplete="new-password" placeholder="••••••••" {...register('confirm')} />
            </FieldShell>
            <Button type="submit" size="lg" full loading={busy} disabled={busy}>{t('auth.updatePassword')}</Button>
          </form>
        </>
      )}
    </AuthShell>
  );
}

export function AuthCallbackPage() {
  const { t } = useT();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const run = async () => {
      const next = params.get('next') || 'home';
      const code = params.get('code');
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      try {
        if (code) {
          const { error: exErr } = await supabase.auth.exchangeCodeForSession(code);
          if (exErr) throw exErr;
        } else if (hash.get('access_token') && hash.get('refresh_token')) {
          const { error: sErr } = await supabase.auth.setSession({
            access_token: hash.get('access_token') as string,
            refresh_token: hash.get('refresh_token') as string,
          });
          if (sErr) throw sErr;
        }
        if (!active) return;
        if (next === 'reset-password') navigate('/reset-password', { replace: true });
        else if (next === 'home') navigate('/', { replace: true });
        else navigate(`/${next.replace(/^\//, '')}`, { replace: true });
      } catch {
        if (active) setError(t('auth.authCallbackError'));
      }
    };
    void run();
    return () => { active = false; };
  }, [navigate, params, t]);

  return (
    <div className="boot-screen">
      <LogoMark size={64} />
      {error ? (
        <>
          <div className="form-error" role="alert">{error}</div>
          <Button onClick={() => navigate('/login')}>{t('auth.backToLogin')}</Button>
        </>
      ) : (
        <>
          <span className="boot-tag">{t('auth.authCallback')}</span>
          <span className="boot-dots"><i /><i /><i /></span>
        </>
      )}
    </div>
  );
}

export function VerifyEmailPage() {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get('email') || '';
  const [sending, setSending] = useState(false);
  const busyRef = useRef(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<ResolvedAuthError | null>(null);

  const resend = async () => {
    if (!email || busyRef.current) return;
    busyRef.current = true;
    setSending(true); setError(null); setSent(false);
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup', email,
        options: { emailRedirectTo: `${AUTH_REDIRECT}?next=home` },
      });
      if (resendError) throw resendError;
      setSent(true);
    } catch (err) {
      setError(resolveAuthError(err, lang));
    } finally {
      busyRef.current = false;
      setSending(false);
    }
  };

  return (
    <AuthShell>
      <MobileBrandRow />
      <div className="auth-success">
        <span className="auth-big-icon"><Mail size={26} /></span>
        <div className="auth-head">
          <h1>{t('auth.verifyTitle')}</h1>
          <p>{t('auth.verifyBody', { email: email || '—' })}</p>
        </div>
        {sent && <div className="form-success"><CheckCircle2 size={16} /> {t('auth.resendSent')}</div>}
        {error && <div className="form-error" role="alert">{error.message}</div>}
        <Button size="lg" full variant="secondary" loading={sending} onClick={resend} disabled={!email || sending}>{t('auth.resend')}</Button>
        <Button size="lg" full onClick={() => navigate('/login', { state: { email } })}>{t('auth.backToLogin')}</Button>
      </div>
    </AuthShell>
  );
}
