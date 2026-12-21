import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { CustomerLayout } from './CustomerLayout';
import { getBookingById, updateBookingStatusAtomic } from '@/src/services/bookingService';
import { Booking } from '@/src/types';
import { BookingStatusBadge, PaymentStatusBadge } from '@/src/components/common/StatusBadge';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { SmartImage } from '@/src/components/common/SmartImage';
import { canCancelBooking, formatDisplayDate } from '@/src/utils/dateUtils';
import { formatCurrency } from '@/src/utils/pricing';

export const CustomerBookingDetailPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = () => {
    if (!bookingId) return;
    setLoading(true);
    getBookingById(bookingId)
      .then(setBooking)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(load, [bookingId]);

  const handleCancel = async () => {
    if (!booking) return;
    setCancelling(true);
    try {
      await updateBookingStatusAtomic(booking.bookingId, 'cancelled', 'Cancelled by customer');
      toast.success('Reservation cancelled.');
      setConfirmOpen(false);
      load();
    } catch {
      toast.error('Unable to cancel this reservation.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <CustomerLayout
      title="Booking Details"
      subtitle={booking ? `Reference: ${booking.bookingId}` : 'Reservation information'}
    >
      <Link
        to="/dashboard/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to My Bookings
      </Link>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Loading booking...
        </div>
      ) : !booking ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-600">
          Reservation not found or access denied.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row gap-5 pb-6 border-b border-slate-100">
            <div className="w-full sm:w-40 h-28 rounded-xl overflow-hidden bg-slate-100 shrink-0">
              <SmartImage
                src={booking.hotelImage}
                alt={booking.hotelName || 'Hotel'}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap gap-2 mb-2">
                <BookingStatusBadge status={booking.bookingStatus} />
                <PaymentStatusBadge status={booking.paymentStatus} />
              </div>
              <h2 className="text-xl font-bold text-slate-900">{booking.hotelName}</h2>
              <p className="text-sm text-slate-600">{booking.roomName || booking.roomType}</p>
              {booking.hotelLocation && (
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {booking.hotelLocation}
                </p>
              )}
            </div>
          </div>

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
              <p className="text-xs text-slate-500">Rooms & Guests</p>
              <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                {booking.numberOfRooms} room{booking.numberOfRooms === 1 ? '' : 's'} ·{' '}
                {booking.numberOfGuests} guests
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Nights</p>
              <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                {booking.numberOfNights}
              </p>
            </div>
          </div>

          {booking.specialRequests && (
            <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
              <p className="text-xs font-semibold text-slate-500 mb-1">Special Requests</p>
              <p>{booking.specialRequests}</p>
            </div>
          )}

          {booking.cancellationReason && (
            <div className="rounded-xl bg-rose-50 border border-rose-100 p-4 text-sm text-rose-800">
              <p className="text-xs font-semibold mb-0.5">Cancellation / Status Note</p>
              <p>{booking.cancellationReason}</p>
            </div>
          )}

          <div className="rounded-2xl bg-slate-50 p-5 space-y-2 text-sm tabular-nums">
            <div className="flex justify-between text-slate-600">
              <span>
                {formatCurrency(booking.pricePerNight)} × {booking.numberOfRooms} ×{' '}
                {booking.numberOfNights} nights
              </span>
              <span>{formatCurrency(booking.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Taxes & GST</span>
              <span>{formatCurrency(booking.taxes)}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900 text-base">
              <span>Total</span>
              <span>{formatCurrency(booking.totalAmount)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Printer className="w-4 h-4" />
              Print Confirmation
            </button>
            {canCancelBooking(booking.checkInDate, booking.bookingStatus) && (
              <button
                onClick={() => setConfirmOpen(true)}
                className="px-5 py-2 rounded-full bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
              >
                Cancel Reservation
              </button>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Cancel this reservation?"
        description="Your reserved room nights will be released immediately."
        confirmLabel="Cancel Booking"
        danger
        loading={cancelling}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleCancel}
      />
    </CustomerLayout>
  );
};
