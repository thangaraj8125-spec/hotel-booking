import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Printer, Calendar, MapPin, ArrowRight } from 'lucide-react';
import { getBookingById } from '@/src/services/bookingService';
import { Booking } from '@/src/types';
import { BookingStatusBadge, PaymentStatusBadge } from '@/src/components/common/StatusBadge';
import { formatDisplayDate } from '@/src/utils/dateUtils';
import { formatCurrency } from '@/src/utils/pricing';
import { SmartImage } from '@/src/components/common/SmartImage';

export const BookingConfirmationPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!bookingId) return;
    getBookingById(bookingId)
      .then(setBooking)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center text-sm text-slate-500">
        Loading booking confirmation...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
        <h1 className="font-serif text-2xl font-bold text-slate-900">Booking not found</h1>
        <p className="text-sm text-slate-600 mt-2 mb-6">
          You may not have permission to view this reservation or the ID is invalid.
        </p>
        <Link to="/dashboard/bookings" className="gold-btn px-6 py-2.5 rounded-full text-sm font-semibold">
          Go to My Bookings
        </Link>
      </div>
    );
  }

  const isFailed = booking.paymentStatus === 'failed';

  return (
    <div className="bg-slate-50/60 min-h-screen py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          {/* Header Banner */}
          <div
            className={`px-6 sm:px-10 py-8 text-center border-b border-slate-100 ${
              isFailed ? 'bg-rose-50/60' : 'bg-amber-50/50'
            }`}
          >
            {isFailed ? (
              <AlertCircle className="w-12 h-12 text-rose-600 mx-auto mb-3" />
            ) : (
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
            )}
            <h1 className="font-serif text-3xl font-bold text-slate-900">
              {isFailed
                ? 'Payment Failed — Not Confirmed'
                : booking.bookingStatus === 'pending'
                ? 'Reservation Request Received'
                : 'Booking Confirmed!'}
            </h1>
            <p className="text-sm text-slate-600 mt-2">
              {isFailed
                ? 'No room inventory was reserved and no charges were made. You can retry booking at any time.'
                : 'Keep this reference ID for check-in and managing your stay from your dashboard.'}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-mono font-semibold text-slate-800">
              Booking ID: {booking.bookingId}
            </div>
          </div>

          <div className="p-6 sm:p-10 space-y-6">
            {/* Property overview */}
            <div className="flex flex-col sm:flex-row gap-4 pb-6 border-b border-slate-100">
              <div className="w-full sm:w-32 h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                <SmartImage
                  src={booking.hotelImage}
                  alt={booking.hotelName || 'Hotel'}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <BookingStatusBadge status={booking.bookingStatus} />
                  <PaymentStatusBadge status={booking.paymentStatus} />
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  {booking.hotelName || 'QuickStay Property'}
                </h2>
                <p className="text-sm text-slate-600">{booking.roomName || booking.roomType}</p>
                {booking.hotelLocation && (
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {booking.hotelLocation}
                  </p>
                )}
              </div>
            </div>

            {/* Stay grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 text-sm">
              <div>
                <p className="text-xs text-slate-500">Check-in</p>
                <p className="font-semibold text-slate-900 mt-0.5 tabular-nums flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#D99B16]" />
                  {formatDisplayDate(booking.checkInDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Check-out</p>
                <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {formatDisplayDate(booking.checkOutDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Duration</p>
                <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {booking.numberOfNights} night{booking.numberOfNights === 1 ? '' : 's'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Guests / Rooms</p>
                <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {booking.numberOfGuests} guests · {booking.numberOfRooms} room{booking.numberOfRooms === 1 ? '' : 's'}
                </p>
              </div>
            </div>

            {/* Guest details */}
            <div className="pt-5 border-t border-slate-100 grid sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Guest Name</p>
                <p className="font-medium text-slate-900 mt-0.5">{booking.guestName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="font-medium text-slate-900 mt-0.5 truncate">{booking.guestEmail}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Phone</p>
                <p className="font-medium text-slate-900 mt-0.5 tabular-nums">{booking.guestPhone}</p>
              </div>
            </div>

            {/* Price Summary */}
            <div className="rounded-2xl bg-slate-50 border border-slate-100 p-5 space-y-2 text-sm tabular-nums">
              <div className="flex justify-between text-slate-600">
                <span>Room Subtotal</span>
                <span>{formatCurrency(booking.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Taxes & GST</span>
                <span>{formatCurrency(booking.taxes)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-slate-900 text-base">
                <span>Total Amount</span>
                <span>{formatCurrency(booking.totalAmount)}</span>
              </div>
              {booking.paymentReference && (
                <p className="text-xs text-slate-500 pt-1">
                  Reference ({booking.paymentMode === 'demo' ? 'Demo Mode' : 'Razorpay'}):{' '}
                  <span className="font-mono">{booking.paymentReference}</span>
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Printer className="w-4 h-4" />
                Print Receipt
              </button>

              <div className="flex items-center gap-3">
                {isFailed && (
                  <Link
                    to={`/hotels/${booking.hotelId}`}
                    className="px-5 py-2.5 rounded-full border border-slate-800 text-sm font-semibold text-slate-900 hover:bg-slate-50"
                  >
                    Retry Booking
                  </Link>
                )}
                <Link
                  to="/dashboard/bookings"
                  className="gold-btn inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-sm font-semibold"
                >
                  View My Bookings
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
