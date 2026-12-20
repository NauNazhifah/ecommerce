# LunaAudio Security Specification (Phase 0)

## Data Invariants
1. **Product Integrity**: Only verified administrators may create, update, or delete `/products/{productId}`. Public readers can only list/read products where `is_active == true`.
2. **PII Isolation (Split Collection)**: Buyer `customer_email`, `customer_phone`, and `shipping_address` are stored exclusively in `/orders/{orderNumber}/private/contact`. Reads, lists, updates, and deletes on `/private/*` are restricted to verified administrators.
3. **Order Lifecycle Integrity**: New orders created via checkout must start with `payment_status == 'Pending'`, `order_status == 'New'`, `stock_deducted == false`, valid `created_at == request.time`, and valid `updated_at == request.time`.
4. **Master Gate & Atomicity**: Creating `/orders/{orderNumber}/private/contact` requires `existsAfter(/orders/{orderNumber})`. Creating `/orders/{orderNumber}/notifications/{notificationId}` requires `exists(/orders/{orderNumber})`.
5. **No Blanket List Scraping**: `/orders` list access is restricted to verified administrators. `/admins` list access is restricted to verified administrators.
6. **Immutable Fields**: `created_at`, `order_number`, `total_amount`, `items`, and `customer_name` cannot be modified after order creation.
7. **Append-Only Audit Log**: `/orders/{orderNumber}/notifications/{notificationId}` forbids `update` and `delete`.
8. **Admin Verification**: Bootstrapped admin check strictly requires `request.auth.token.email == 'nau.zhifah@gmail.com' && request.auth.token.email_verified == true`, or membership in `/admins/{uid}`.

## Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Product**: `{ ...validProduct, isFeaturedCheat: true }` → rejected by `hasOnly(...)`.
2. **Email Spoofing for Admin**: Auth token with `email: 'nau.zhifah@gmail.com'` and `email_verified: false` reading `/orders` → rejected by `email_verified == true`.
3. **Guest Scraping Orders List**: Unauthenticated `list` query on `/orders` → rejected by `isAdmin()`.
4. **Guest Reading PII Subcollection**: Unauthenticated `get` on `/orders/ORD-20261220-0482/private/contact` → rejected by `isAdmin()`.
5. **Forged Paid Order on Create**: Guest `create` on `/orders/ORD-9999` with `payment_status: 'Paid'` → rejected by create state invariant.
6. **Self-Assigned Admin Role**: Signed-in non-admin creating `/admins/{theirUid}` with `role: 'Admin'` → rejected by `isAdmin()`.
7. **Poisoned Document ID**: `create` on `/products/../../bad$id` or 200-char ID → rejected by `isValidId()`.
8. **Negative Price / Stock**: Admin updating product with `price: -100` or `stock: -5` → rejected by numeric bounds.
9. **Client Timestamp Forgery**: Creating an order with backdated `created_at` instead of `request.time` → rejected by temporal integrity check.
10. **Immutable Order Total Mutation**: Updating `/orders/{id}` to alter `total_amount` or `items` → rejected by `affectedKeys().hasOnly(...)` and equality check.
11. **Orphaned Notification Log**: Creating `/orders/NONEXISTENT/notifications/n1` → rejected by `exists(/orders/NONEXISTENT)`.
12. **Audit Log Tampering**: Admin or guest attempting `update` or `delete` on `/orders/{id}/notifications/n1` → rejected by `allow update, delete: if false`.
