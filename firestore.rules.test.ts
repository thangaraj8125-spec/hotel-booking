/**
 * Firestore Security Rules Verification Spec
 * Run against the Firebase Local Emulator Suite when @firebase/rules-unit-testing is installed:
 *   npm i -D @firebase/rules-unit-testing vitest
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 */

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Self-assign owner role on user profile creation',
    collection: 'users/cust_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Escalate existing customer role to owner via update',
    collection: 'users/cust_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Inject undeclared shadow field (isVerified: true)',
    collection: 'users/cust_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Customer A reading Customer B private booking',
    collection: 'bookings/b_cust_2',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Owner A updating Owner B hotel listing',
    collection: 'hotels/hotel_owner_b',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Owner A creating room with spoofed ownerId under Owner B hotel',
    collection: 'rooms/room_spoof',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Customer tampering pricePerNight below Firestore room price',
    collection: 'bookings/b_tamper_price',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Customer bypassing GST calculation with taxes: 0',
    collection: 'bookings/b_zero_tax',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Failed payment claiming bookingStatus: confirmed',
    collection: 'bookings/b_failed_confirm',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Re-opening a cancelled booking back to confirmed as customer',
    collection: 'bookings/b_cancelled',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Submitting review linked to pending (non-completed) booking',
    collection: 'reviews/rev_unverified',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Non-admin modifying settings/platform',
    collection: 'settings/platform',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
] as const;
