# Security Specification — A New Year For You Platform

## Data Invariants
1. A creator profile `/users/{userId}` can only be read, created, or updated by its authenticated owner (`request.auth.uid == userId`).
2. A greeting metadata document `/greetings/{greetingId}` requires `ownerId == request.auth.uid`, valid `id`, allowed enum values for `templateId`, `status`, and `openMode`, and server-enforced timestamps (`request.time`).
3. Only the owner may list their greetings (`resource.data.ownerId == request.auth.uid`), edit metadata, change unlock time, unpublish, or delete.
4. A protected payload `/greetings/{greetingId}/payload/content` can be read by its owner at any time (for private creator preview) and by public recipients **ONLY** when the parent greeting has `status == 'published'` OR (`status == 'scheduled'` AND `request.time >= parent.unlockAt`). Changing the recipient device clock cannot bypass Firestore's `request.time`.
5. Draft greetings and their payloads are strictly inaccessible to non-owners.
6. Public recipients may only atomically increment `viewsCount` by exactly `+1` on a published/unlocked greeting.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/greetings/{id}/payload/content` when parent `status == 'scheduled'` and `request.time < parent.unlockAt`.
2. Non-owner read of `/greetings/{id}` when `status == 'draft'`.
3. Non-owner read of `/greetings/{id}/payload/content` when `status == 'draft'`.
4. Non-owner `list` query on `/greetings` without owner scope.
5. Non-owner read of another user's `/users/{otherUid}` profile (PII isolation).
6. Creating `/greetings/{id}` with spoofed `ownerId` != `request.auth.uid`.
7. Creating `/greetings/{id}` with ghost/shadow field (`isAdmin: true`).
8. Creating `/greetings/{id}` with unverified email token (`email_verified == false`).
9. Updating `/greetings/{id}` as non-owner attempting to modify `title` or `unlockAt`.
10. Public view increment jumping `viewsCount` by `+500` instead of `+1`.
11. Injecting oversized string (>12000 chars) into `letterBody` or invalid `id` with path traversal characters.
12. Creating `/greetings/{id}/payload/content` with unbounded `wishes` array (>12 items) or mismatched `ownerId`.
