import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';

dotenv.config();

type ThirdPartyProvider = 'facebook' | 'instagram' | 'tiktok';

interface PendingOAuthState {
  provider: ThirdPartyProvider;
  createdAt: number;
}

interface ProviderServerConfig {
  provider: ThirdPartyProvider;
  label: string;
  clientIdEnv: string;
  clientSecretEnv: string;
  authorizeUrl: string;
  tokenUrl: string;
  scopes: string;
  clientIdParam: 'client_id' | 'client_key';
}

const PROVIDER_CONFIGS: Record<ThirdPartyProvider, ProviderServerConfig> = {
  facebook: {
    provider: 'facebook',
    label: 'Facebook',
    clientIdEnv: 'FACEBOOK_CLIENT_ID',
    clientSecretEnv: 'FACEBOOK_CLIENT_SECRET',
    authorizeUrl: 'https://www.facebook.com/v19.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v19.0/oauth/access_token',
    scopes: 'public_profile,email',
    clientIdParam: 'client_id',
  },
  instagram: {
    provider: 'instagram',
    label: 'Instagram',
    clientIdEnv: 'INSTAGRAM_CLIENT_ID',
    clientSecretEnv: 'INSTAGRAM_CLIENT_SECRET',
    authorizeUrl: 'https://www.instagram.com/oauth/authorize',
    tokenUrl: 'https://api.instagram.com/oauth/access_token',
    scopes: 'instagram_business_basic',
    clientIdParam: 'client_id',
  },
  tiktok: {
    provider: 'tiktok',
    label: 'TikTok',
    clientIdEnv: 'TIKTOK_CLIENT_KEY',
    clientSecretEnv: 'TIKTOK_CLIENT_SECRET',
    authorizeUrl: 'https://www.tiktok.com/v2/auth/authorize/',
    tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
    scopes: 'user.info.basic,user.info.profile',
    clientIdParam: 'client_key',
  },
};

const STATE_TTL_MS = 10 * 60 * 1000;
const pendingStates = new Map<string, PendingOAuthState>();

function pruneExpiredStates() {
  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (now - entry.createdAt > STATE_TTL_MS) {
      pendingStates.delete(key);
    }
  }
}

function getAppBaseUrl(): string {
  const raw =
    process.env.APP_URL ||
    'https://ais-dev-a6gutj5le5qytfhmssxzre-525335358324.europe-west1.run.app';
  return raw.replace(/\/+$/, '');
}

function getCallbackUrl(): string {
  return `${getAppBaseUrl()}/auth/callback`;
}

function getProviderCredentials(provider: ThirdPartyProvider): {
  clientId: string;
  clientSecret: string;
  configured: boolean;
} {
  const cfg = PROVIDER_CONFIGS[provider];
  const rawId = (process.env[cfg.clientIdEnv] || '').trim();
  const rawSecret = (process.env[cfg.clientSecretEnv] || '').trim();
  const isPlaceholder = (val: string) =>
    !val || val.startsWith('YOUR_') || val.startsWith('MY_');
  const configured = !isPlaceholder(rawId) && !isPlaceholder(rawSecret);
  return {
    clientId: rawId,
    clientSecret: rawSecret,
    configured,
  };
}

function createProviderAuthUrl(provider: ThirdPartyProvider): {
  configured: boolean;
  url: string | null;
  callbackUrl: string;
} {
  pruneExpiredStates();
  const cfg = PROVIDER_CONFIGS[provider];
  const { clientId, configured } = getProviderCredentials(provider);
  const callbackUrl = getCallbackUrl();

  if (!configured) {
    return { configured: false, url: null, callbackUrl };
  }

  const state = `${provider}_${crypto.randomBytes(16).toString('hex')}`;
  pendingStates.set(state, { provider, createdAt: Date.now() });

  const params = new URLSearchParams({
    [cfg.clientIdParam]: clientId,
    redirect_uri: callbackUrl,
    response_type: 'code',
    scope: cfg.scopes,
    state,
  });

  if (provider === 'facebook') {
    params.set('auth_type', 'rerequest');
  }

  return {
    configured: true,
    url: `${cfg.authorizeUrl}?${params.toString()}`,
    callbackUrl,
  };
}

function renderPopupPostMessageHtml(payload: Record<string, unknown>, message: string): string {
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const safeText = message
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `<!doctype html>
<html lang="pt">
  <head>
    <meta charset="utf-8" />
    <title>Autenticação Ilu</title>
    <style>
      body { font-family: system-ui, sans-serif; background: #FAF8F5; color: #1c1917; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; text-align: center; }
      .card { background: #fff; border: 1px solid #e7e5e4; border-radius: 14px; padding: 24px; max-width: 380px; box-shadow: 0 10px 25px rgba(0,0,0,0.06); }
      p { margin: 0; font-size: 14px; line-height: 1.5; }
    </style>
  </head>
  <body>
    <div class="card">
      <p>${safeText}</p>
    </div>
    <script>
      (function () {
        var payload = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(payload, '*');
          setTimeout(function () { window.close(); }, 350);
        } else {
          window.location.href = '/';
        }
      })();
    </script>
  </body>
</html>`;
}

async function exchangeProviderCodeForUser(
  provider: ThirdPartyProvider,
  code: string
): Promise<{ id: string; displayName: string; email?: string; handle?: string }> {
  const cfg = PROVIDER_CONFIGS[provider];
  const { clientId, clientSecret } = getProviderCredentials(provider);
  const redirectUri = getCallbackUrl();

  if (provider === 'facebook') {
    const tokenParams = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
    });
    const tokenRes = await fetch(`${cfg.tokenUrl}?${tokenParams.toString()}`);
    if (!tokenRes.ok) {
      throw new Error('Falha ao obter token OAuth do Facebook.');
    }
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      throw new Error('Token de acesso do Facebook ausente.');
    }

    const meRes = await fetch(
      `https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(
        tokenData.access_token
      )}`
    );
    if (!meRes.ok) {
      throw new Error('Não foi possível ler o perfil do Facebook.');
    }
    const me = (await meRes.json()) as { id?: string; name?: string; email?: string };
    return {
      id: me.id || crypto.randomUUID(),
      displayName: me.name || 'Utilizador Facebook',
      email: me.email,
    };
  }

  if (provider === 'instagram') {
    const body = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
      code,
    });
    const tokenRes = await fetch(cfg.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    if (!tokenRes.ok) {
      throw new Error('Falha ao obter token OAuth do Instagram.');
    }
    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      user_id?: string | number;
    };
    if (!tokenData.access_token) {
      throw new Error('Token de acesso do Instagram ausente.');
    }

    const meRes = await fetch(
      `https://graph.instagram.com/me?fields=id,username,name&access_token=${encodeURIComponent(
        tokenData.access_token
      )}`
    );
    const me = meRes.ok
      ? ((await meRes.json()) as { id?: string; username?: string; name?: string })
      : {};
    const username = me.username ? `@${me.username.replace(/^@/, '')}` : undefined;
    return {
      id: String(me.id || tokenData.user_id || crypto.randomUUID()),
      displayName: me.name || username || 'Utilizador Instagram',
      handle: username,
    };
  }

  // TikTok OAuth v2
  const body = new URLSearchParams({
    client_key: clientId,
    client_secret: clientSecret,
    code,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri,
  });
  const tokenRes = await fetch(cfg.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  if (!tokenRes.ok) {
    throw new Error('Falha ao obter token OAuth do TikTok.');
  }
  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    open_id?: string;
  };
  if (!tokenData.access_token) {
    throw new Error('Token de acesso do TikTok ausente.');
  }

  const meRes = await fetch(
    'https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,username',
    {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    }
  );
  const mePayload = meRes.ok
    ? ((await meRes.json()) as {
        data?: { user?: { open_id?: string; display_name?: string; username?: string } };
      })
    : {};
  const tikUser = mePayload.data?.user;
  const handle = tikUser?.username
    ? `@${tikUser.username.replace(/^@/, '')}`
    : undefined;
  return {
    id: tikUser?.open_id || tokenData.open_id || crypto.randomUUID(),
    displayName: tikUser?.display_name || handle || 'Utilizador TikTok',
    handle,
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.get('/api/auth/providers', (_req: Request, res: Response) => {
    const providers: Record<
      ThirdPartyProvider,
      { configured: boolean; url: string | null; callbackUrl: string }
    > = {
      facebook: createProviderAuthUrl('facebook'),
      instagram: createProviderAuthUrl('instagram'),
      tiktok: createProviderAuthUrl('tiktok'),
    };
    res.json({
      callbackUrl: getCallbackUrl(),
      providers,
    });
  });

  app.get('/api/auth/:provider/url', (req: Request, res: Response) => {
    const rawProvider = String(req.params.provider || '').toLowerCase();
    if (
      rawProvider !== 'facebook' &&
      rawProvider !== 'instagram' &&
      rawProvider !== 'tiktok'
    ) {
      res.status(400).json({ error: 'Fornecedor OAuth inválido.' });
      return;
    }

    const result = createProviderAuthUrl(rawProvider);
    res.json({
      provider: rawProvider,
      configured: result.configured,
      url: result.url,
      callbackUrl: result.callbackUrl,
    });
  });

  const handleOAuthCallback = async (req: Request, res: Response) => {
    pruneExpiredStates();
    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    const errorParam =
      typeof req.query.error_description === 'string'
        ? req.query.error_description
        : typeof req.query.error === 'string'
        ? req.query.error
        : '';

    const pending = state ? pendingStates.get(state) : undefined;
    if (state) {
      pendingStates.delete(state);
    }

    if (errorParam || !code || !pending) {
      const errMessage = errorParam
        ? `Autorização cancelada ou recusada: ${errorParam}`
        : 'Pedido de autenticação inválido ou expirado. Tente novamente.';
      res
        .status(200)
        .send(
          renderPopupPostMessageHtml(
            {
              type: 'OAUTH_AUTH_ERROR',
              provider: pending?.provider || null,
              error: errMessage,
            },
            errMessage
          )
        );
      return;
    }

    try {
      const user = await exchangeProviderCodeForUser(pending.provider, code);
      res.status(200).send(
        renderPopupPostMessageHtml(
          {
            type: 'OAUTH_AUTH_SUCCESS',
            provider: pending.provider,
            user,
          },
          'Autenticação concluída com sucesso. Esta janela será fechada automaticamente.'
        )
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir a autenticação com a rede social.';
      res.status(200).send(
        renderPopupPostMessageHtml(
          {
            type: 'OAUTH_AUTH_ERROR',
            provider: pending.provider,
            error: msg,
          },
          msg
        )
      );
    }
  };

  app.get(['/auth/callback', '/auth/callback/'], handleOAuthCallback);

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
