export const MIN_PASSWORD_LENGTH = 6;

export type AuthErrorKind =
  | 'rateLimit'
  | 'emailInUse'
  | 'passwordTooShort'
  | 'weakPassword'
  | 'invalidCredentials'
  | 'emailNotConfirmed'
  | 'network'
  | 'usernameTaken'
  | 'generic';

export interface AuthErrorInfo {
  kind: AuthErrorKind;
  status?: number;
  code?: string;
}

export interface ResolvedAuthError {
  kind: AuthErrorKind;
  message: string;
}

interface ErrorLike {
  message?: unknown;
  error_description?: unknown;
  details?: unknown;
  hint?: unknown;
  code?: unknown;
  status?: unknown;
}

interface AuthCopy {
  rateLimit: string;
  emailInUse: string;
  passwordTooShort: string;
  weakPassword: string;
  invalidCredentials: string;
  emailNotConfirmed: string;
  network: string;
  usernameTaken: string;
  generic: string;
  retry: string;
  signInInstead: string;
  passwordHint: string;
}

const COPY: Record<string, AuthCopy> = {
  en: {
    rateLimit: 'Too many tries. Wait a few minutes and try again.',
    emailInUse: 'This email already has an account.',
    passwordTooShort: 'Password is too short. Use at least 6 characters.',
    weakPassword: 'Pick a stronger password. Use at least 6 characters and avoid common words.',
    invalidCredentials: 'Incorrect email or password.',
    emailNotConfirmed: 'Please verify your email before signing in.',
    network: 'Network unavailable. Check your connection and try again.',
    usernameTaken: 'That username is already taken.',
    generic: 'Something went wrong. Please try again.',
    retry: 'Try again',
    signInInstead: 'Sign in instead',
    passwordHint: 'At least 6 characters.',
  },
  'zh-CN': {
    rateLimit: '尝试次数过多，请等几分钟后再试。',
    emailInUse: '这个邮箱已经注册过账号。',
    passwordTooShort: '密码太短，至少需要 6 个字符。',
    weakPassword: '请换一个更安全的密码，至少 6 个字符，并避免常见词语。',
    invalidCredentials: '邮箱或密码不正确。',
    emailNotConfirmed: '请先验证邮箱，然后登录。',
    network: '网络不可用，请检查网络后再试。',
    usernameTaken: '这个用户名已经被使用。',
    generic: '出了点问题，请再试一次。',
    retry: '再试一次',
    signInInstead: '去登录',
    passwordHint: '至少 6 个字符。',
  },
  'zh-TW': {
    rateLimit: '嘗試次數過多，請等幾分鐘後再試。',
    emailInUse: '這個電子郵件已經註冊過帳號。',
    passwordTooShort: '密碼太短，至少需要 6 個字元。',
    weakPassword: '請改用更安全的密碼，至少 6 個字元，並避免常見詞語。',
    invalidCredentials: '電子郵件或密碼不正確。',
    emailNotConfirmed: '請先驗證電子郵件，然後登入。',
    network: '網路無法使用，請檢查連線後再試。',
    usernameTaken: '這個使用者名稱已經被使用。',
    generic: '出了點問題，請再試一次。',
    retry: '再試一次',
    signInInstead: '去登入',
    passwordHint: '至少 6 個字元。',
  },
};

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function authCopy(lang: string): AuthCopy {
  return COPY[lang] || COPY.en;
}

export function rawAuthMessage(error: unknown): string {
  if (typeof error === 'string') return error.trim();
  if (error && typeof error === 'object') {
    const e = error as ErrorLike;
    return [e.message, e.error_description, e.details, e.hint].map(text).filter(Boolean).join(' ');
  }
  return '';
}

export function classifyAuthError(error: unknown): AuthErrorInfo {
  const raw = rawAuthMessage(error);
  const code = error && typeof error === 'object' ? text((error as ErrorLike).code) : '';
  const status = error && typeof error === 'object' && typeof (error as ErrorLike).status === 'number'
    ? (error as ErrorLike).status as number
    : undefined;
  const haystack = `${raw} ${code}`.toLowerCase();
  const base = { status, code: code || undefined };

  if (status === 429 || /over_email_send_rate_limit|over_request_rate_limit|rate limit|too many requests|too many attempts|too many tries|for security purposes.*(wait|second)/.test(haystack)) {
    return { ...base, kind: 'rateLimit' };
  }
  if (/user_already_exists|email_exists|already been registered|already registered|already has an account|user already exists|email address is already/.test(haystack)) {
    return { ...base, kind: 'emailInUse' };
  }
  if (/password should be at least|password.*too short|password.*minimum|at least \d+ characters|minimum password length|weak_password/.test(haystack)) {
    const weakOnly = /weak_password/.test(code.toLowerCase()) && !/at least|too short|minimum/.test(raw.toLowerCase());
    return { ...base, kind: weakOnly ? 'weakPassword' : 'passwordTooShort' };
  }
  if (/invalid login credentials|invalid credentials|invalid email or password/.test(haystack)) {
    return { ...base, kind: 'invalidCredentials' };
  }
  if (/email not confirmed|email_not_confirmed|not confirmed|verify your email/.test(haystack)) {
    return { ...base, kind: 'emailNotConfirmed' };
  }
  if (/failed to fetch|networkerror|network error|network unavailable|load failed|fetch failed|timeout|timed out|offline|err_name_not_resolved/.test(haystack)) {
    return { ...base, kind: 'network' };
  }
  if (/username.*(taken|exists|duplicate)|profiles_username_key|duplicate key.*username/.test(haystack)) {
    return { ...base, kind: 'usernameTaken' };
  }
  return { ...base, kind: 'generic' };
}

export function resolveAuthError(error: unknown, lang: string): ResolvedAuthError {
  const info = classifyAuthError(error);
  const copy = authCopy(lang);
  if (info.kind === 'generic') {
    const raw = rawAuthMessage(error);
    if (raw && raw.length <= 180 && !/database error|unexpected failure|failed to execute|violates|constraint|sqlstate/i.test(raw)) {
      return { kind: 'generic', message: raw };
    }
  }
  return { kind: info.kind, message: copy[info.kind] };
}
