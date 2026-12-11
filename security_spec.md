# Security Specification (`security_spec.md`) — Ginga & Ritmo Academy

## 1. Data Invariants

1. **Default-Deny Catch-All**: Every path not explicitly matched is unconditionally denied (`allow read, write: if false;`).
2. **Verified Identity Gate**: Every write operation requires a signed-in user with `request.auth.token.email_verified == true`.
3. **PII Split-Collection Isolation**: Personal contact details (`email`, `phone`, `parentEmail`) are isolated inside `/users/{userId}/private/{docId}`, and access to both `/users/{userId}` and `/users/{userId}/private/{docId}` is strictly limited to `isOwner(userId) || isAdmin()`, with relational parent verification (`get(/databases/$(database)/documents/users/$(userId)).data.uid == request.auth.uid`).
4. **Strict Key & Size Blueprints**: Every `create` and `update` invokes `isValid[Entity](incoming())`, enforcing `keys().hasAll(...)`, `keys().hasOnly(...)`, string length bounds (`<= maxLength`), numeric bounds, and enum allowlists.
5. **Action-Based Updates & Terminal State Locking**: Once an `Order` reaches terminal state `pago` or `cancelado`, or a `ClassBooking` reaches `presente` or `cancelado`, non-admin users cannot mutate it further.
6. **Temporal & Ownership Immutability**: `createdAt == request.time` on creation, `updatedAt == request.time` on update, and `uid`/`userId`/`createdAt` are immutable across updates.
7. **Secure List Queries**: Every `allow list` rule evaluates `resource.data.userId == request.auth.uid || isAdmin()` without delegating filtering to the client or performing `get()`/`exists()` inside list rules where avoidable.
8. **Backoffice & ERP Isolation**: `/erpSyncLogs/{logId}` and `/admins/{adminId}` are strictly restricted to verified administrators (`isAdmin()`). Students have zero read or write access to financial/ERP backoffice collections.

---

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Payload 1 (Shadow Field Injection on UserProfile)**: Adding `"isAdmin": true` to `/users/{userId}` on create. Rejected by `keys().hasOnly(...)`.
2. **Payload 2 (Unverified Admin Email Spoof)**: Authenticating with `email: "alsoncomboio@gmail.com"` but `email_verified: false`. Rejected by `isVerifiedUser()`.
3. **Payload 3 (Cross-User PII Read)**: User `uid_student_b` attempting `get` on `/users/uid_student_a/private/contact`. Rejected by `isOwner(userId) || isAdmin()`.
4. **Payload 4 (Orphaned Private Subdocument)**: Creating `/users/{userId}/private/contact` when parent `/users/{userId}` does not exist. Rejected by relational parent `get()` gate.
5. **Payload 5 (ID Poisoning / 2KB Document ID)**: Creating `/orders/{2048_char_id}`. Rejected by `isValidId(orderId)` (`size() <= 128` and regex `^[a-zA-Z0-9_\-]+$`).
6. **Payload 6 (Client Timestamp Forgery)**: Creating `/orders/ord_1` with backdated `createdAt`. Rejected by `incoming().createdAt == request.time`.
7. **Payload 7 (Order Terminal State Reversal)**: Updating `/orders/ord_1` after `status == 'pago'` to `aguardando_pagamento` as a regular user. Rejected by terminal state lock `existing().status == 'aguardando_pagamento'`.
8. **Payload 8 (Order Price Tampering on Update)**: Student updating `totalKwanza` on an existing order. Rejected by `affectedKeys().hasOnly(['status', 'updatedAt'])`.
9. **Payload 9 (Identity Spoofing on Booking Create)**: User `uid_a` creating a booking with `userId: "uid_b"`. Rejected by `data.userId == request.auth.uid`.
10. **Payload 10 (Unbounded String DoS on Items Summary)**: Sending a 50,000-character string in `itemsSummary`. Rejected by `data.itemsSummary.size() <= 500`.
11. **Payload 11 (Unauthorized Student Access to ERP Sync Logs)**: Student attempting `get` or `create` on `/erpSyncLogs/log_1`. Rejected by `isAdmin()`.
12. **Payload 12 (Blanket List Scraping on Orders)**: Student running an unfiltered `list` query on `/orders` without `where('userId', '==', uid)`. Rejected by `resource.data.userId == request.auth.uid`.
