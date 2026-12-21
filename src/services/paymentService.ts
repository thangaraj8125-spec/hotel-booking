/**
 * Modular Payment Service
 * -----------------------
 * Currently configured in clearly labelled DEMO PAYMENT MODE so no secret keys
 * are exposed and bookings can be tested end-to-end safely.
 *
 * For live Razorpay integration:
 * 1. Create a trusted backend endpoint (e.g. /api/payments/create-order) using
 *    process.env.RAZORPAY_KEY_ID and process.env.RAZORPAY_KEY_SECRET.
 * 2. Verify HMAC-SHA256 signatures server-side on /api/payments/verify.
 * 3. Only transition booking paymentStatus to 'paid' after backend verification.
 */

export type PaymentModeConfig = 'demo' | 'razorpay';

export interface DemoPaymentResult {
  status: 'demo_success' | 'demo_pending' | 'demo_failed';
  reference: string;
  message: string;
}

export function getActivePaymentMode(): PaymentModeConfig {
  const configured = import.meta.env.VITE_PAYMENT_MODE;
  return configured === 'razorpay' ? 'razorpay' : 'demo';
}

export async function processDemoPayment(
  outcome: 'demo_success' | 'demo_pending' | 'demo_failed'
): Promise<DemoPaymentResult> {
  // Brief realistic processing pause for demo UX
  await new Promise((resolve) => setTimeout(resolve, 750));

  if (outcome === 'demo_success') {
    return {
      status: 'demo_success',
      reference: `DEMO_TXN_${Date.now().toString(36).toUpperCase()}`,
      message: 'Demo payment simulated successfully (no real money charged).',
    };
  }

  if (outcome === 'demo_pending') {
    return {
      status: 'demo_pending',
      reference: `PAY_AT_HOTEL_${Date.now().toString(36).toUpperCase()}`,
      message: 'Reservation placed with payment pending at check-in.',
    };
  }

  return {
    status: 'demo_failed',
    reference: `DEMO_FAIL_${Date.now().toString(36).toUpperCase()}`,
    message: 'Simulated payment failure. Room inventory was not charged or reserved.',
  };
}
