import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { CalendarDays, Star, X } from 'lucide-react';
import { CustomerLayout } from './CustomerLayout';
import { useAuth } from '@/src/context/AuthContext';
import { listCustomerBookings, updateBookingStatusAtomic } from '@/src/services/bookingService';
import { submitHotelReview } from '@/src/services/reviewService';
import { Booking } from '@/src/types';
import { BookingStatusBadge, PaymentStatusBadge } from '@/src/components/common/StatusBadge';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { SmartImage } from '@/src/components/common/SmartImage';
import { TableRowSkeleton } from '@/src/components/common/LoadingSkeleton';
import { canCancelBooking, formatDisplayDate, isUpcomingStay } from '@/src/utils/dateUtils';
import { formatCurrency } from '@/src/utils/pricing';

export const CustomerBookingsPage: React.FC = () => {
  const { firebaseUser, profile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'all';

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const load = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const data = await listCustomerBookings(firebaseUser.uid);
      setBookings(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load your bookings.');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = bookings.filter((b) => {
    if (activeTab === 'upcoming') return isUpcomingStay(b.checkInDate, b.bookingStatus);
    if (activeTab === 'history') return !isUpcomingStay(b.checkInDate, b.bookingStatus);
    return true;
  });

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await updateBookingStatusAtomic(
        cancelTarget.bookingId,
        'cancelled',
        'Cancelled by customer prior to check-in'
      );
      toast.success('Booking cancelled and room inventory released.');
      setCancelTarget(null);
      await load();
    } catch (err) {
      console.error(err);
      toast.error('Could not cancel booking. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget || !firebaseUser) return;
    if (reviewComment.trim().length < 5) {
      toast.error('Please write at least 5 characters for your review.');
      return;
    }
    setSubmittingReview(true);
    try {
      await submitHotelReview({
        customerId: firebaseUser.uid,
        customerName: profile?.fullName || firebaseUser.displayName || 'Guest',
        hotelId: reviewTarget.hotelId,
        bookingId: reviewTarget.bookingId,
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success('Thank you! Your verified review is now published.');
      setReviewTarget(null);
      setReviewComment('');
      setReviewRating(5);
    } catch (err) {
      console.error(err);
      toast.error('Could not submit review. Only completed stays can be reviewed.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <CustomerLayout
      title="My Bookings"
      subtitle="View upcoming reservations, past stays, and cancel eligible trips."
    >
      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl w-fit mb-6">
        {[
          { key: 'all', label: `All (${bookings.length})` },
          {
            key: 'upcoming',
            label: `Upcoming (${bookings.filter((b) => isUpcomingStay(b.checkInDate, b.bookingStatus)).length})`,
          },
          {
            key: 'history',
            label: `History (${bookings.filter((b) => !isUpcomingStay(b.checkInDate, b.bookingStatus)).length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSearchParams(tab.key === 'all' ? {} : { tab: tab.key })}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
              activeTab === tab.key
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-semibold">Property / Room</th>
                <th className="px-4 py-3 font-semibold">Dates</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-900">No bookings in this view</p>
                    <p className="text-xs text-slate-500 mt-1 mb-4">
                      Start exploring QuickStay destinations to plan your next trip.
                    </p>
                    <Link
                      to="/hotels"
                      className="gold-btn px-5 py-2 rounded-full text-xs font-semibold"
                    >
                      Browse Hotels
                    </Link>
                  </td>
                </tr>
              ) : (
                filtered.map((b) => {
                  const eligibleCancel = canCancelBooking(b.checkInDate, b.bookingStatus);
                  return (
                    <tr key={b.bookingId} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-10 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                            <SmartImage
                              src={b.hotelImage}
                              alt={b.hotelName || 'Hotel'}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">
                              {b.hotelName || b.hotelId}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {b.roomType} · <span className="font-mono">{b.bookingId.slice(0, 12)}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        <p>{formatDisplayDate(b.checkInDate)}</p>
                        <p className="text-slate-400">to {formatDisplayDate(b.checkOutDate)}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-bold text-slate-900 tabular-nums">
                          {formatCurrency(b.totalAmount)}
                        </p>
                        <div className="mt-1">
                          <PaymentStatusBadge status={b.paymentStatus} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <BookingStatusBadge status={b.bookingStatus} />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-2">
                        <Link
                          to={`/dashboard/bookings/${b.bookingId}`}
                          className="inline-block px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Details
                        </Link>
                        {eligibleCancel && (
                          <button
                            onClick={() => setCancelTarget(b)}
                            className="px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-medium text-rose-600 hover:bg-rose-50"
                          >
                            Cancel
                          </button>
                        )}
                        {b.bookingStatus === 'completed' && (
                          <button
                            onClick={() => setReviewTarget(b)}
                            className="gold-btn px-3 py-1.5 rounded-lg text-xs font-semibold"
                          >
                            Review
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel reservation?"
        description={`Are you sure you want to cancel your stay at ${cancelTarget?.hotelName}? Reserved room inventory will be released immediately.`}
        confirmLabel="Yes, Cancel Booking"
        danger
        loading={cancelling}
        onCancel={() => setCancelTarget(null)}
        onConfirm={handleCancel}
      />

      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Write a Review</h3>
                <p className="text-xs text-slate-500">{reviewTarget.hotelName}</p>
              </div>
              <button onClick={() => setReviewTarget(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= reviewRating
                            ? 'fill-[#F5B72F] text-[#F5B72F]'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Your Experience
                </label>
                <textarea
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share what stood out during your stay..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none resize-none"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="gold-btn w-full h-11 rounded-full text-sm font-semibold disabled:opacity-60"
              >
                {submittingReview ? 'Submitting...' : 'Submit Verified Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </CustomerLayout>
  );
};
