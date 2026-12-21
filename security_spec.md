# QuickStay Security Specification & Red-Team Audit

## 1. Data Invariants

1. **Identity & Role Integrity**: A user document at `users/{uid}` is strictly bound to `request.auth.uid`. Non-admin users can only create profiles with `role: "customer"` and can never modify their own `role`, `uid`, `email`, or `createdAt`.
2. **Owner-Scoped Properties**: Only verified `owner` or `admin` accounts can create hotels. `hotel.ownerId` must equal `request.auth.uid` on creation and is immutable afterward.
3. **Room-to-Hotel Lineage**: A room cannot exist without an existing parent hotel. `room.ownerId` must match the parent hotel's `ownerId` (never trusted from client input).
4. **Authoritative Booking Math & State Machine**:
   - `booking.customerId` must equal `request.auth.uid`.
   - `booking.ownerId` and `booking.pricePerNight` must match the live `rooms/{roomId}` document.
   - `subtotal == pricePerNight * numberOfRooms * numberOfNights`.
   - `taxes == round(subtotal * (pricePerNight > 7500 ? 0.18 : 0.12))`.
   - `totalAmount == subtotal + taxes`.
   - `paymentStatus` maps deterministically to `bookingStatus` (`demo_paid -> confirmed`, `pending -> pending`, `failed -> cancelled`).
   - `numberOfRooms <= room.totalInventory` and `numberOfGuests <= room.maxGuests * numberOfRooms`.
   - Once a booking reaches a terminal status (`cancelled`, `completed`, `rejected`), only an admin can alter it.
5. **PII Isolation**: `users/{uid}`, `bookings/{bookingId}`, and `favourites/{id}` reject blanket signed-in reads. Every `allow list` evaluates ownership (`resource.data.customerId`, `resource.data.ownerId`, or `resource.data.userId`).
6. **Platform-Wide Settings**: `settings/platform` is publicly readable for banners/cancellation policy text, and writable strictly by verified admins (`email_verified == true`).
7. **Verified Reviews**: Reviews can only be created when referencing a `completed` booking belonging to the caller for the exact `hotelId`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with `PERMISSION_DENIED`)

1. **Role Escalation on Signup**: `POST /users/{uid}` with `{ role: "admin" }` or `{ role: "owner" }` by a regular customer.
2. **Role Escalation on Update**: `PATCH /users/{uid}` with `{ role: "owner" }` by the account holder.
3. **Shadow / Ghost Field Injection**: `PATCH /users/{uid}` with `{ fullName: "A", isVerified: true }`.
4. **Cross-User Booking Read**: Customer A calls `get` or `list` on Customer B's booking.
5. **Cross-Owner Hotel Edit**: Owner A calls `update` or `delete` on Owner B's hotel.
6. **Spoofed Room Ownership**: Owner A creates a room referencing Owner B's `hotelId` or setting `ownerId: ownerB`.
7. **Client Price Tampering**: Customer creates a booking with `pricePerNight: 100` for an `8900` INR room.
8. **Zero-Tax Bypass**: Customer creates a booking with `taxes: 0` on a valid room subtotal.
9. **Payment State Shortcut**: Customer creates a booking with `{ paymentStatus: "failed", bookingStatus: "confirmed" }` or `{ paymentStatus: "paid" }`.
10. **Terminal State Re-opening**: Customer updates a `cancelled` booking back to `confirmed`.
11. **Unverified Review Forgery**: Customer creates a review with a `pending` or unrelated `bookingId`.
12. **Unauthorized Platform Settings Edit**: Regular customer or owner writes to `settings/platform`.

## 3. Red-Team Audit Summary

| Collection | Identity Spoofing | State Shortcutting | Resource Poisoning | PII Blanket Read | Shadow Field Guard |
| --- | --- | --- | --- | --- | --- |
| `users` | Blocked (`uid == userId`, `role` immutable) | Blocked (self-admin rejected) | Blocked (`maxLength` checks) | Blocked (`isOwner \|\| isAdmin`) | Blocked (`hasOnly`) |
| `hotels` | Blocked (`ownerId == auth.uid`) | N/A | Blocked (`size()`, list bounds) | Public active only | Blocked (`hasOnly`) |
| `rooms` | Blocked (`ownerId == parentHotel.ownerId`) | N/A | Blocked (`inventory <= 500`) | Public active only | Blocked (`hasOnly`) |
| `roomAvailability` | Blocked (`hotelId == parentRoom.hotelId`) | Bounded delta (`-20..+20`) | Blocked (`bookedCount <= totalInventory`) | Counts only (no PII) | Blocked (`hasOnly`) |
| `bookings` | Blocked (`customerId == auth.uid`, `ownerId == room.ownerId`) | Blocked (payment↔status map + terminal lock) | Blocked (`nights <= 90`, `rooms <= 20`) | Blocked (customer/owner/admin) | Blocked (`hasOnly`) |
| `favourites` | Blocked (`userId == auth.uid`, ID match) | N/A | Blocked (`isValidId`) | Blocked (`userId == auth.uid`) | Blocked (`hasOnly`) |
| `reviews` | Blocked (`customerId == auth.uid`) | Blocked (requires `completed` booking) | Blocked (`comment <= 800`) | Public reviews only (no email/phone) | Blocked (`hasOnly`) |
| `settings` | Blocked (`isAdmin()` + `email_verified`) | N/A | Blocked (`banner <= 240`) | Public config only | Blocked (`hasOnly`) |
