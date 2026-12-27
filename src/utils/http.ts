import { ApiError } from '../types';

export interface FetchRetryOptions {
  userAgent?: string;
  accept?: string;
  timeoutMs?: number;
  retries?: number;
}

export function clampLimit(raw: number | string | undefined, def = 10, max = 50): number {
  if (raw === undefined || raw === null || raw === '') return def;
  const n = typeof raw === 'number' ? raw : Number(String(raw).trim());
  if (!Number.isFinite(n) || n < 1) return def;
  return Math.min(Math.floor(n), max);
}

export function stripHtml(input: string | null | undefined): string {
  if (!input) return '';
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export async function fetchWithRetry(
  url: string,
  init: RequestInit = {},
  opts: FetchRetryOptions = {},
): Promise<Response> {
  const timeoutMs = opts.timeoutMs ?? 15_000;
  const retries = opts.retries ?? 1;
  const headers = new Headers(init.headers);
  if (opts.userAgent && !headers.has('User-Agent')) {
    headers.set('User-Agent', opts.userAgent);
  }
  if (opts.accept && !headers.has('Accept')) {
    headers.set('Accept', opts.accept);
  }

  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...init, headers, signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) return res;
      if (res.status === 429 || res.status >= 500) {
        lastErr = new ApiError(`Upstream returned HTTP ${res.status}`, res.status === 429 ? 429 : 502);
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
          continue;
        }
        throw lastErr;
      }
      const bodyText = await res.text().catch(() => '');
      throw new ApiError(
        `Upstream error HTTP ${res.status}: ${bodyText.slice(0, 180)}`,
        res.status >= 400 && res.status < 500 ? res.status : 502,
      );
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof ApiError && err.status < 500 && err.status !== 429) throw err;
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
      }
    }
  }
  if (lastErr instanceof ApiError) throw lastErr;
  throw new ApiError(`Upstream request failed: ${String(lastErr)}`, 502);
}
