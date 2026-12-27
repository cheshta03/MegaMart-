# Security Specification — Kova Hardware

## 1. Data Invariants
1. Every document in `/products` has a valid uppercase SKU, non-negative integer `priceCents` and `stock`, bounded string sizes, and server timestamp `updatedAt`. Only verified sellers/admins may write.
2. Every document in `/users/{userId}` is accessible strictly to `userId` or a verified admin. Clients can never self-assign `role: "seller"`.
3. Every document in `/orders/{orderId}` contains PII (email, shipping address) and is strictly isolated to `resource.data.userId == request.auth.uid` or verified admin. Once `status` reaches `Delivered` or `Cancelled`, non-admin updates are blocked.
4. Every document in `/tracking/{orderNumber}` contains NO PII (no name, email, phone, or street address) and permits single-document `get` by exact `orderNumber` only. `list` is forbidden to prevent order enumeration.
5. Every document in `/inventoryLogs/{logId}` is readable and creatable strictly by verified admins and is immutable after creation.
6. Raw card PAN/CVV numbers are never transmitted to or stored in Firestore or the backend server; only masked tokenized summaries (`Card · Visa •••• 4242`) are persisted.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated product write**: `create /products/p1` with `auth = null`.
2. **Customer modifying product price**: `update /products/p1` with `priceCents: 1` by verified non-admin user.
3. **Self-assigned seller role**: `create /users/u1` with `{ role: "seller", ... }` by `u1`.
4. **Shadow field injection on order**: `create /orders/o1` including extra field `isRefunded: true`.
5. **Cross-user order read (PII leak)**: `get /orders/o1` where `resource.data.userId != request.auth.uid`.
6. **Blanket order list scrape**: `list /orders` without matching `userId == request.auth.uid`.
7. **Tracking collection enumeration**: `list /tracking` by any non-admin user.
8. **Forged email spoofing**: Request with `email: "cheshtapatidar9@gmail.com"` and `email_verified: false`.
9. **Identity spoofing on order create**: `create /orders/o1` with `userId: "victimUid"` while authenticated as `"attackerUid"`.
10. **ID poisoning**: `create /products/<1.5KB string>` or invalid characters (`$bad!`).
11. **Value poisoning / client timestamp forgery**: `create /orders/o1` with backdated `createdAt` or `totalCents: -500`.
12. **Terminal state mutation**: `update /orders/o1` by non-admin when `existing().status == "Delivered"`.

## 3. Red Team Audit Checklist
- Catch-all default deny sits at the top of `match /databases/{database}/documents`.
- Zero blanket reads on PII collections.
- `isValid[Entity]` helper called on every `create` and `update`.
- `request.resource` never referenced in `read` or `delete`.
- All strings and arrays have explicit `.size()` bounds.
- `affectedKeys().hasOnly(...)` enforced on all action-based updates.
- Server time `request.time` enforced on `createdAt` and `updatedAt`.
