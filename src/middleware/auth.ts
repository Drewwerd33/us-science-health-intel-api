import { Env } from '../types';

export interface AuthResult {
  authorized: boolean;
  reason?: string;
}

export function checkAuth(request: Request, env: Env): AuthResult {
  if ((env.AUTH_ENABLED ?? 'false').toLowerCase() !== 'true') {
    return { authorized: true };
  }

  const rapidSecret = env.RAPIDAPI_PROXY_SECRET?.trim();
  const reqRapid = request.headers.get('X-RapidAPI-Proxy-Secret')?.trim();
  if (rapidSecret && reqRapid && reqRapid === rapidSecret) {
    return { authorized: true };
  }

  const keysRaw = env.API_KEYS?.trim();
  if (keysRaw) {
    const validKeys = new Set(keysRaw.split(',').map((k) => k.trim()).filter(Boolean));
    const headerKey =
      request.headers.get('X-API-Key')?.trim() ??
      request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '').trim() ??
      new URL(request.url).searchParams.get('api_key')?.trim();
    if (headerKey && validKeys.has(headerKey)) {
      return { authorized: true };
    }
  }

  return { authorized: false, reason: 'Unauthorized: valid X-API-Key, Bearer token, or X-RapidAPI-Proxy-Secret required' };
}
