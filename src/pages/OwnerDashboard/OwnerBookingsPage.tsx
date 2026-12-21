import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { CalendarCheck } from 'lucide-react';
import { OwnerLayout } from './OwnerLayout';
import { useAuth } from '@/src/context/AuthContext';
import { listOwnerBookings, updateBookingStatusAtomic } from '@/src/services/bookingService';
import { Booking, BookingStatus } from '@/src/types';
import { BookingStatusBadge, PaymentStatusBadge } from '@/src/components/common/StatusBadge';
import { formatDisplayDate } from '@/src/utils/dateUtils';
import { formatCurrency } from '@/src/utils/pricing';

export const OwnerBookingsPage: React.FC = () => {
  const { firebaseUser, isAdmin } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const data = await listOwnerBookings(firebaseUser.uid, isAdmin);
      setBookings(data);
    } catch {
      toast.error('Failed to load reservations.');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (bookingId: string, status: BookingStatus) => {
    setBusyId(bookingId);
    try {
      await updateBookingStatusAtomic(
        bookingId,
        status,
        status === 'rejected'
          ? 'Rejected by property host'
          : status === 'cancelled'
          ? 'Cancelled by property host'
          : undefined
      );
      toast.success(`Booking marked as ${status}.`);
      await load();
    } catch (err) {
      console.error(err);
      toast.error('Could not update booking status.');
    } finally {
      setBusyId(null);
    }
  };

  const visible = statusFilter === 'all' ? bookings : bookings.filter((b) => b.bookingStatus === statusFilter);

  return (
    <OwnerLayout
      title="Bookings Management"
      subtitle="Approve pending requests, manage check-ins, and complete stays."
    >
      <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl w-fit mb-6">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled', 'rejected'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
              statusFilter === st ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-semibold">Guest / ID</th>
                <th className="px-4 py-3 font-semibold">Property & Room</th>
                <th className="px-4 py-3 font-semibold">Dates</th>
                <th className="px-4 py-3 font-semibold">Payment</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">Loading bookings...</td>
                </tr>
              ) : visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center">
                    <CalendarCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-900">No reservations found</p>
                  </td>
                </tr>
              ) : (
                visible.map((b) => (
                  <tr key={b.bookingId} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{b.guestName}</p>
                      <p className="text-xs text-slate-500 font-mono">{b.bookingId.slice(0, 14)}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-slate-800">{b.hotelName}</p>
                      <p className="text-slate-500">
                        {b.roomType} · {b.numberOfRooms} rm · {b.numberOfGuests} guests
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs tabular-nums whitespace-nowrap">
                      <p>{formatDisplayDate(b.checkInDate)}</p>
                      <p className="text-slate-400">to {formatDisplayDate(b.checkOutDate)}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="text-xs font-bold text-slate-900 tabular-nums mb-1">
                        {formatCurrency(b.totalAmount)}
                      </p>
                      <PaymentStatusBadge status={b.paymentStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <BookingStatusBadge status={b.bookingStatus} />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                      {b.bookingStatus === 'pending' && (
                        <>
                          <button
                            disabled={busyId === b.bookingId}
                            onClick={() => handleStatusChange(b.bookingId, 'confirmed')}
                            className="gold-btn px-2.5 py-1 rounded-lg text-xs font-semibold disabled:opacity-50"
                          >
                            Confirm
                          </button>
                          <button
                            disabled={busyId === b.bookingId}
                            onClick={() => handleStatusChange(b.bookingId, 'rejected')}
                            className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 text-xs font-medium hover:bg-rose-50 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {b.bookingStatus === 'confirmed' && (
                        <>
                          <button
                            disabled={busyId === b.bookingId}
                            onClick={() => handleStatusChange(b.bookingId, 'completed')}
                            className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 disabled:opacity-50"
                          >
                            Complete
                          </button>
                          <button
                            disabled={busyId === b.bookingId}
                            onClick={() => handleStatusChange(b.bookingId, 'cancelled')}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-100 disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </OwnerLayout>
  );
};
