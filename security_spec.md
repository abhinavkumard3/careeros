# CareerPilot AI Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: Every `/users/{userId}` document contains PII (`email`, `name`) and MUST only be readable, creatable, updatable, and deletable when `request.auth != null && request.auth.token.email_verified == true && request.auth.uid == userId`. Blanket `list` queries on `/users` are strictly forbidden.
2. **Master Gate Relational Sync**: Every subcollection document under `/users/{userId}/workspaces/{workspaceId}` and `/users/{userId}/agentMessages/{messageId}` MUST verify that the parent `/users/{userId}` document exists and has `ownerId == request.auth.uid` (or `existsAfter` during atomic creation), and the child document's `ownerId` matches `request.auth.uid == userId`.
3. **Immutable Ownership & Creation Timestamps**: `ownerId`, `workspaceId`, and `createdAt` cannot be modified after creation. `createdAt == request.time` on `create`, and `updatedAt == request.time` on `create` and `update`.
4. **Anti-Update-Gap & Anti-Shadow-Field Enforcement**: Every `create` checks `keys().hasAll(...) && keys().hasOnly(...)` and every `update` uses action-gated `affectedKeys().hasOnly(...)` wrapped by `isValid[Entity](incoming())`.
5. **Bounded Arrays & Strings**: All strings enforce explicit `.size()` upper bounds, all IDs match `^[a-zA-Z0-9_\-]+$`, and all lists enforce `.size() <= MAX` plus first-element type validation when non-empty.

## 2. The "Dirty Dozen" Attack Payloads (All Must Result in PERMISSION_DENIED)
1. **Unauthenticated Read**: `get /users/stu1` with `request.auth == null`.
2. **Unverified Email Write**: `create /users/stu1` with `request.auth.token.email_verified == false`.
3. **Cross-User PII Read**: `get /users/stu1` signed in as `stu2`.
4. **Blanket User List Scraping**: `list /users` signed in as any verified user.
5. **Identity Spoofing on Create**: `create /users/stu1/workspaces/primary` with `ownerId: "stu2"` while signed in as `stu1`.
6. **Shadow Ghost Field Injection**: `create /users/stu1` including unexpected field `isAdmin: true`.
7. **Timestamp Forgery on Create**: `create /users/stu1` with backdated `createdAt` (`createdAt != request.time`).
8. **Immutable Field Tampering on Update**: `update /users/stu1/workspaces/primary` changing `ownerId` or `createdAt`.
9. **Path ID Poisoning**: `create /users/stu1/workspaces/bad..slash..id` or 500-char document ID.
10. **Denial-of-Wallet Oversized String/List**: `update /users/stu1/workspaces/primary` with `dailyCoachNote` > 1000 chars or `skills.size() > 100`.
11. **Orphaned Subcollection Write**: `create /users/stu1/workspaces/primary` when parent `/users/stu1` does not exist.
12. **Unfiltered Subcollection List Bypass**: `list /users/stu1/agentMessages` signed in as `stu2`.
