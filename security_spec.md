# Security Specification — Subha Dhali Studio Portfolio

## 1. Data Invariants
1. Public visitors can read app portfolio listings (`get` and `list` on `/apps`) because app listings contain only public Play Store catalog metadata and zero PII.
2. Only the verified developer admin (`subhadhali77@gmail.com` with `email_verified == true`, or an explicit UID in `/admins/{uid}`) may create, update, or delete documents in `/apps/{appId}`.
3. Every `/apps/{appId}` document must pass strict key allowlisting (`hasAll` + `hasOnly`), package ID format validation, Play Store URL prefix enforcement (`https://play.google.com/store/apps/details?id=...`), bounded string/list lengths, strict `disclosures` boolean map schema, immutable `ownerId` and `createdAt`, and server-enforced timestamps (`request.time`).
4. `/admins/{uid}` is read-only to the owner or an admin and completely locked against client writes.
5. Default-deny catch-all (`match /{document=**}`) rejects all unmapped paths.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Create**: Anonymous visitor attempts to create `/apps/fake-app`. Expected: `PERMISSION_DENIED`.
2. **Non-Admin Authenticated Create**: Signed-in user with `random@gmail.com` (`email_verified: true`) attempts to create `/apps/hacked-app`. Expected: `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: User with `subhadhali77@gmail.com` and `email_verified: false` attempts to create/update `/apps/hero`. Expected: `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Admin attempts to create `/apps/hero` with extra ghost field `isFeaturedSuper: true`. Expected: `PERMISSION_DENIED`.
5. **OwnerId Spoofing**: Admin attempts to create `/apps/hero` with `ownerId: "someone-else-uid"`. Expected: `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: Admin attempts to create `/apps/hero` with `createdAt` set to a past timestamp instead of `request.time`. Expected: `PERMISSION_DENIED`.
7. **Immutable Field Mutation**: Admin attempts to update `ownerId` or `createdAt` on `/apps/hero`. Expected: `PERMISSION_DENIED`.
8. **Malicious Play URL Injection**: Admin attempts to save `playUrl: "javascript:alert(1)"` or `"https://evil.example.com"`. Expected: `PERMISSION_DENIED`.
9. **Path ID Poisoning**: Attacker attempts `get` or `create` on `/apps/invalid..id$$$` or 200-char ID. Expected: `PERMISSION_DENIED`.
10. **Unbounded Features Array (Denial of Wallet)**: Admin attempts to save 50 feature items in `features`. Expected: `PERMISSION_DENIED`.
11. **Malformed Disclosures Map**: Admin attempts to omit `camera` or pass string `"true"` instead of boolean in `disclosures`. Expected: `PERMISSION_DENIED`.
12. **Privilege Escalation on `/admins/{uid}`**: Signed-in user attempts to write `/admins/{theirUid}` with `{ uid: theirUid, role: "admin" }`. Expected: `PERMISSION_DENIED`.
