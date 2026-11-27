# Photobooth Studio — Firestore Security Specification

## 1. Data Invariants
1. **PII Isolation**: `/users/{userId}` documents contain user email and display name and are strictly readable/writable only by the verified owner (`request.auth.uid == userId`).
2. **Project Ownership**: `/projects/{projectId}` documents are strictly private to their creator (`ownerId == request.auth.uid`). A project UUID alone never grants access.
3. **Immutable Ownership & Timestamps**: `ownerId`, `id`, and `createdAt` can never be mutated after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Master Gate Relational Sync**: `/projects/{projectId}/exports/{exportId}` requires parent `/projects/{projectId}` to exist and be owned by `request.auth.uid` via `get()`.
5. **Bounded Arrays & Strings**: `photos.size() <= 8`, `elements.size() <= 100`, `frameCount >= 2 && frameCount <= 8`, all strings length-capped, all path IDs validated with `^[a-zA-Z0-9_-]+$`.
6. **Optimistic Concurrency**: Project updates must increment or preserve valid version numbers and only modify allowlisted design keys via `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Attack Payloads (Must All Return PERMISSION_DENIED)
1. **Cross-User Project Read**: Authenticated User B attempts `get` on `/projects/{projectOwnedByA}`.
2. **Unscoped List Scraping**: Authenticated User B queries `/projects` without `where('ownerId', '==', uid)`.
3. **Identity Spoofing on Create**: User A creates `/projects/p1` with `ownerId: "user-B"`.
4. **Ownership Hijack on Update**: User A updates `/projects/p1` trying to change `ownerId` to `"user-B"`.
5. **Shadow Ghost Field Injection**: User A updates `/projects/p1` adding `{ isAdmin: true }`.
6. **Client Timestamp Forgery**: User A creates `/projects/p1` with a past `createdAt` timestamp instead of `request.time`.
7. **Unverified Email Write**: Authenticated user with `email_verified == false` attempts to write `/projects/p1`.
8. **ID Poisoning**: User A creates `/projects/../../bad$id!` containing illegal path characters or >128 chars.
9. **Frame Count Overflow**: User A creates `/projects/p1` with `frameCount: 99` or `photos` array of 20 items.
10. **PII Blanket Read**: User B attempts `get` on `/users/{userA}`.
11. **Orphaned Export Record**: User A creates `/projects/nonexistent/exports/e1` where parent project does not exist.
12. **Value Poisoning on Update**: User A updates `name` on `/projects/p1` to a 5000-char string or boolean.
