export interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
  bucket: string;
}

export function getSupabaseAdminConfig(): SupabaseConfig {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'moments-media').trim();

  if (!url || !serviceRoleKey) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }

  // Only permit https Supabase endpoints (defense-in-depth against misconfiguration)
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('SUPABASE_INVALID_URL');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('SUPABASE_INVALID_URL');
  }

  return { url: parsed.origin, serviceRoleKey, bucket };
}

export function sanitizeStoragePath(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 400) return null;
  if (trimmed.startsWith('/') || trimmed.includes('\\') || trimmed.includes('..') || trimmed.includes('//')) {
    return null;
  }
  if (!/^[a-zA-Z0-9_\-./]+$/.test(trimmed)) return null;
  return trimmed;
}

export function encodeStoragePath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/');
}

export async function createSignedUploadUrl(
  config: SupabaseConfig,
  storagePath: string
): Promise<{ signedUrl: string; token: string; path: string }> {
  const endpoint = `${config.url}/storage/v1/object/upload/sign/${encodeURIComponent(config.bucket)}/${encodeStoragePath(storagePath)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.serviceRoleKey}`,
      apikey: config.serviceRoleKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase sign upload failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as { url?: string; token?: string };
  if (!data.url) {
    throw new Error('Supabase did not return a signed upload URL');
  }

  const signedUrl = data.url.startsWith('http')
    ? data.url
    : `${config.url}/storage/v1${data.url.startsWith('/') ? '' : '/'}${data.url}`;

  return {
    signedUrl,
    token: data.token || '',
    path: storagePath,
  };
}

export async function createSignedReadUrl(
  config: SupabaseConfig,
  storagePath: string,
  expiresInSeconds = 3600
): Promise<string> {
  const endpoint = `${config.url}/storage/v1/object/sign/${encodeURIComponent(config.bucket)}/${encodeStoragePath(storagePath)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.serviceRoleKey}`,
      apikey: config.serviceRoleKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ expiresIn: expiresInSeconds }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase sign read failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as { signedURL?: string; signedUrl?: string };
  const rawUrl = data.signedURL || data.signedUrl;
  if (!rawUrl) {
    throw new Error('Supabase did not return a signed read URL');
  }

  return rawUrl.startsWith('http')
    ? rawUrl
    : `${config.url}/storage/v1${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
}

export async function deleteObject(
  config: SupabaseConfig,
  storagePath: string
): Promise<void> {
  const endpoint = `${config.url}/storage/v1/object/${encodeURIComponent(config.bucket)}`;
  const res = await fetch(endpoint, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${config.serviceRoleKey}`,
      apikey: config.serviceRoleKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefixes: [storagePath] }),
  });

  if (!res.ok && res.status !== 404) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase delete failed (${res.status}): ${errText.slice(0, 200)}`);
  }
}
