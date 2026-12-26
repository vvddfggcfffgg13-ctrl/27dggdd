import { jsonResponse } from './_lib/firebaseAuth';

export async function handler() {
  const now = new Date();
  return jsonResponse(200, {
    serverTimeMs: now.getTime(),
    serverTimeIso: now.toISOString(),
  });
}
