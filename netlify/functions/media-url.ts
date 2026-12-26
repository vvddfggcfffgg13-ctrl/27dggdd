import {
  extractBearerToken,
  getFirebaseProjectId,
  getFirestoreDatabaseId,
  jsonResponse,
  verifyFirebaseIdToken,
} from './_lib/firebaseAuth';
import {
  createSignedReadUrl,
  getSupabaseAdminConfig,
  sanitizeStoragePath,
} from './_lib/supabaseAdmin';

interface HandlerEvent {
  httpMethod: string;
  headers: Record<string, string | undefined>;
  body: string | null;
}

interface FirestoreDocResponse {
  fields?: {
    ownerId?: { stringValue?: string };
    status?: { stringValue?: string };
    unlockAt?: { timestampValue?: string };
  };
}

async function fetchPublicGreetingMeta(greetingId: string) {
  const projectId = getFirebaseProjectId();
  const dbId = getFirestoreDatabaseId();
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(dbId)}/documents/greetings/${encodeURIComponent(greetingId)}`;
  const res = await fetch(url, { method: 'GET' });
  if (!res.ok) return null;
  const data = (await res.json()) as FirestoreDocResponse;
  const ownerId = data.fields?.ownerId?.stringValue || '';
  const status = data.fields?.status?.stringValue || '';
  const unlockAtIso = data.fields?.unlockAt?.timestampValue || '';
  const unlockAtMs = unlockAtIso ? Date.parse(unlockAtIso) : NaN;
  return { ownerId, status, unlockAtMs };
}

export async function handler(event: HandlerEvent) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed' });
  }

  let config;
  try {
    config = getSupabaseAdminConfig();
  } catch (err) {
    const code = err instanceof Error ? err.message : 'SUPABASE_NOT_CONFIGURED';
    return jsonResponse(503, {
      error: 'Supabase Storage server credentials are not configured on Netlify yet.',
      code,
    });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON body' });
  }

  const rawPath = typeof payload.storagePath === 'string' ? payload.storagePath : '';
  const storagePath = sanitizeStoragePath(rawPath);
  const greetingId = typeof payload.greetingId === 'string' ? payload.greetingId.trim() : '';

  if (!storagePath || !storagePath.startsWith('users/')) {
    return jsonResponse(400, { error: 'Invalid storagePath' });
  }

  // Extract ownerUid and optional pathGreetingId from users/{ownerUid}/greetings/{greetingId}/...
  const match = storagePath.match(/^users\/([a-zA-Z0-9_-]{1,128})\/greetings\/([a-zA-Z0-9_-]{3,64})\//);
  if (!match) {
    return jsonResponse(400, { error: 'storagePath must match users/{uid}/greetings/{greetingId}/...' });
  }
  const pathOwnerId = match[1];
  const pathGreetingId = match[2];

  // Check optional caller Firebase auth
  let isOwner = false;
  let isAdmin = false;
  const token = extractBearerToken(event.headers);
  if (token) {
    try {
      const user = await verifyFirebaseIdToken(token);
      isOwner = user.uid === pathOwnerId;
      isAdmin = user.isAdmin;
    } catch {
      // Unverified token simply falls through to public unlock verification
    }
  }

  if (!isOwner && !isAdmin) {
    const targetGreetingId = greetingId && greetingId === pathGreetingId ? greetingId : pathGreetingId;
    const meta = await fetchPublicGreetingMeta(targetGreetingId);
    if (!meta || meta.ownerId !== pathOwnerId) {
      return jsonResponse(403, { error: 'Access denied for this media asset' });
    }
    const unlocked =
      meta.status === 'published' ||
      (meta.status === 'scheduled' && Number.isFinite(meta.unlockAtMs) && Date.now() >= meta.unlockAtMs);
    if (!unlocked) {
      return jsonResponse(403, {
        error: 'Greeting is still locked until its scheduled unlock time',
        code: 'GREETING_LOCKED',
      });
    }
  }

  try {
    const signedUrl = await createSignedReadUrl(config, storagePath, 3600);
    return jsonResponse(200, {
      signedUrl,
      expiresIn: 3600,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create signed read URL';
    return jsonResponse(502, {
      error: message,
      code: 'SUPABASE_SIGN_READ_FAILED',
    });
  }
}
