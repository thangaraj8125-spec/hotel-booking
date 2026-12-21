# QuickStay — Full-Stack Hotel Booking Platform

QuickStay is a production-oriented hotel booking platform built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Firebase (Authentication, Cloud Firestore, Storage)**. It features a Figma-inspired hospitality interface, real-time room inventory transactions, role-based access control, a Customer Dashboard, and a dedicated Hotel Owner Dashboard.

## Prerequisites

- **Node.js** `20.x` or later (`npm` `10.x`+)
- A **Firebase project** with Authentication, Cloud Firestore, and Storage enabled

## Installation

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Firebase Setup

1. **Firebase Configuration**
   - In AI Studio, `firebase-applet-config.json` is automatically generated when Firebase is provisioned.
   - For external deployments, copy `.env.example` to `.env` and populate your Firebase client keys (`VITE_FIREBASE_*`).

2. **Authentication Providers**
   - Google Sign-In is configured automatically via AI Studio Firebase provisioning.
   - To enable **Email & Password** login/registration, open **Firebase Console → Authentication → Sign-in method** and enable **Email/Password**.

3. **Firestore Security Rules & Indexes**
   - Rules file: `firestore.rules`
   - Composite indexes: `firestore.indexes.json`
   - Storage rules: `storage.rules`
   - Deploy via Firebase CLI:
     ```bash
     firebase deploy --only firestore:rules,firestore:indexes,storage:rules
     ```

4. **Roles & Owner Onboarding**
   - Newly registered accounts are strictly assigned `role: "customer"`.
   - Security rules block users from escalating their own `role` field.
   - The verified admin account (`thangaraj8125@gmail.com`) is bootstrapped as `admin` so you can test the Owner Dashboard immediately.
   - To grant another user `owner` access, update their `users/{uid}.role` document to `"owner"` from the Firebase Console or an Admin SDK backend script.

5. **Seeding the Demo Catalog (8 Properties, 24 Rooms)**
   - Sign in with the admin account and click **Initialize Firestore Catalog** (on the Homepage banner or inside **Owner Dashboard → Overview**).
   - Seeding is guarded by a `meta/seed` sentinel document so it runs at most once without duplicating records.
   - Included properties: Grand Palace Resort (Ooty), Mountain View Retreat (Kodaikanal), Royal Heritage Hotel (Chennai), Ocean Breeze Resort (Goa), Green Valley Stay (Coimbatore), City Comfort Suites (Bengaluru), Lakeview Luxury Resort (Yercaud), and Hilltop Grand Residency (Munnar).

## Payment Architecture (Demo Mode / Razorpay Ready)

- Checkout runs in a clearly labelled **Demo Payment Mode** (`src/services/paymentService.ts`) supporting:
  - Simulated Paid (`demo_paid` → Confirmed, inventory reserved)
  - Pay at Property (`pending` → Pending host confirmation, inventory reserved)
  - Failed Payment Test (`failed` → Cancelled, zero inventory reserved)
- To enable live **Razorpay** payments later:
  1. Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to server-side environment variables only.
  2. Implement server-side order creation and HMAC-SHA256 signature verification.
  3. Update `booking.paymentStatus` to `"paid"` strictly from your verified backend endpoint.

## Security Notes

Please review and customize `firestore.rules` and `storage.rules` before launching broadly in production—especially around `roomAvailability` writes if moving to server-side Cloud Functions for payment webhooks.
