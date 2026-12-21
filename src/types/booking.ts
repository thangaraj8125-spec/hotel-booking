export type PaymentStatus = 'pending' | 'demo_paid' | 'paid' | 'failed' | 'refunded';
export type PaymentMode = 'demo' | 'razorpay';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'rejected';

export interface Booking {
  bookingId: string;
  customerId: string;
  ownerId: string;
  hotelId: string;
  hotelName?: string;
  hotelImage?: string;
  hotelLocation?: string;
  roomId: string;
  roomName?: string;
  roomType?: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests?: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  numberOfRooms: number;
  numberOfNights: number;
  pricePerNight: number;
  subtotal: number;
  taxes: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  paymentMode: PaymentMode;
  bookingStatus: BookingStatus;
  cancellationReason?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CreateBookingPayload {
  hotelId: string;
  roomId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests?: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  numberOfRooms: number;
  paymentOutcome: 'demo_success' | 'demo_pending' | 'demo_failed';
}
