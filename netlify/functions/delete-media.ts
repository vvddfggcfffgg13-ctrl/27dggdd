import {
  extractBearerToken,
  jsonResponse,
  verifyFirebaseIdToken,
} from './_lib/firebaseAuth';
import {
  deleteObject,
  getSupabaseAdminConfig,
  sanitizeStoragePath,
} from './_lib/supabaseAdmin';

interface HandlerEvent {
  httpMethod: string;
  headers: Record<string, string | undefined>;
  body: string | null;
}

export async function handler(event: HandlerEvent) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed' });
  }

  const token = extractBearerToken(event.headers);
  if (!token) {
    return jsonResponse(401, { error: 'Authentication required' });
  }

  let user;
  try {
    user = await verifyFirebaseIdToken(token);
  } catch {
    return jsonResponse(401, { error: 'Invalid or expired Firebase ID token' });
  }

  let config;
  try {
    config = getSupabaseAdminConfig();
  } catch {
    return jsonResponse(503, {
      error: 'Supabase Storage server credentials are not configured on Netlify yet.',
      code: 'SUPABASE_NOT_CONFIGURED',
    });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON body' });
  }

  const storagePath = sanitizeStoragePath(typeof payload.storagePath === 'string' ? payload.storagePath : '');
  if (!storagePath) {
    return jsonResponse(400, { error: 'Invalid storagePath' });
  }

  if (!user.isAdmin && !storagePath.startsWith(`users/${user.uid}/`)) {
    return jsonResponse(403, { error: 'You can only delete your own media files' });
  }

  try {
    await deleteObject(config, storagePath);
    return jsonResponse(200, { deleted: true, storagePath });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete object';
    return jsonResponse(502, { error: message });
  }
}
