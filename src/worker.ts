const ROBOTS_NOINDEX = 'noindex, nofollow';

/** Basic認証＋noindex で保護するパス（準備中ページ・資料PDF・プレビュー画像） */
const PROTECTED_PREFIXES = [
  '/services',
  '/downloads',
  '/contact',
  '/images/service-guide',
] as const;

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Hash both values to fixed SHA-256 digests before timingSafeEqual
 * so length mismatches cannot leak via short-circuit timing.
 */
async function timingSafeEqualText(provided: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(provided)),
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
  ]);
  return crypto.subtle.timingSafeEqual(providedHash, expectedHash);
}

function decodeBasicCredentials(authHeader: string | null): { user: string; pass: string } | null {
  if (!authHeader) return null;
  const match = /^Basic\s+(.+)$/i.exec(authHeader.trim());
  if (!match) return null;

  try {
    const binary = atob(match[1].trim());
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    const colonIndex = decoded.indexOf(':');
    if (colonIndex === -1) return null;

    return {
      user: decoded.slice(0, colonIndex),
      pass: decoded.slice(colonIndex + 1),
    };
  } catch {
    return null;
  }
}

function unauthorizedResponse(): Response {
  return new Response('Authentication required.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Saiyo Penguin Preview", charset="UTF-8"',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': ROBOTS_NOINDEX,
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}

function misconfiguredResponse(): Response {
  return new Response('Basic authentication is not configured.', {
    status: 503,
    headers: {
      'Cache-Control': 'no-store',
      'X-Robots-Tag': ROBOTS_NOINDEX,
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const pathname = new URL(request.url).pathname;

    // 公開対象パス（トップ・ノウハウ記事・プロフィール・プライバシーポリシー・robots/sitemap/llms 等）は認証なしで配信
    if (!isProtectedPath(pathname)) {
      return env.ASSETS.fetch(request);
    }

    try {
      const expectedUser = env.BASIC_AUTH_USER;
      const expectedPass = env.BASIC_AUTH_PASS;

      if (!expectedUser || !expectedPass) {
        console.error(
          JSON.stringify({
            message: 'basic_auth_secrets_missing',
            path: pathname,
          })
        );
        return misconfiguredResponse();
      }

      const credentials = decodeBasicCredentials(request.headers.get('Authorization'));
      if (!credentials) {
        return unauthorizedResponse();
      }

      const [userOk, passOk] = await Promise.all([
        timingSafeEqualText(credentials.user, expectedUser),
        timingSafeEqualText(credentials.pass, expectedPass),
      ]);

      if (!userOk || !passOk) {
        return unauthorizedResponse();
      }

      const assetResponse = await env.ASSETS.fetch(request);
      const headers = new Headers(assetResponse.headers);
      headers.set('X-Robots-Tag', ROBOTS_NOINDEX);
      headers.set('Cache-Control', 'private, no-cache');

      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error(
        JSON.stringify({
          message: 'worker_fetch_error',
          error: message,
          path: pathname,
        })
      );
      return new Response('Internal server error.', {
        status: 500,
        headers: {
          'Cache-Control': 'no-store',
          'X-Robots-Tag': ROBOTS_NOINDEX,
          'Content-Type': 'text/plain; charset=utf-8',
        },
      });
    }
  },
} satisfies ExportedHandler<Env>;
