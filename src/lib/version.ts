export const APP_VERSION = '1.0.3';

export const DEFAULT_RELEASE_NOTES_URL = 'https://api.github.com/repos/jimmy-code-create/kazeternal-app/releases/latest';

export function releaseNotesUrl(): string {
  const configured = (import.meta.env.VITE_RELEASE_NOTES_URL as string | undefined)?.trim();
  return configured || DEFAULT_RELEASE_NOTES_URL;
}

function versionParts(value: string): number[] | null {
  const match = /(\d+(?:\.\d+)*)/.exec(value.trim());
  if (!match) return null;
  return match[1].split('.').map((part) => Number(part));
}

function compareVersions(a: number[], b: number[]): number {
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i += 1) {
    const left = a[i] ?? 0;
    const right = b[i] ?? 0;
    if (left !== right) return left > right ? 1 : -1;
  }
  return 0;
}

/** Extract a semantic version from a release-note response or plain text. */
export function parseLatestVersion(payload: unknown): string | null {
  if (typeof payload === 'string') {
    const match = /\bv?(\d+\.\d+\.\d+)\b/.exec(payload);
    return match ? match[1] : null;
  }
  if (!payload || typeof payload !== 'object') return null;
  const record = payload as Record<string, unknown>;
  for (const key of ['tag_name', 'version', 'latest_version', 'name']) {
    const value = record[key];
    if (typeof value === 'string') {
      const match = /\bv?(\d+\.\d+\.\d+)\b/.exec(value);
      if (match) return match[1];
    }
  }
  return null;
}

/** True only when latest is a real newer version than current. */
export function isNewerVersion(latest: string | null | undefined, current = APP_VERSION): boolean {
  if (!latest || !current) return false;
  const a = versionParts(latest);
  const b = versionParts(current);
  if (!a || !b) return false;
  return compareVersions(a, b) > 0;
}

export async function fetchLatestVersion(
  fetchImpl: typeof fetch = fetch,
  url = releaseNotesUrl(),
  timeoutMs = 4000,
): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    });
    if (!response || !response.ok) return null;
    const payload = await response.json();
    return parseLatestVersion(payload);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
