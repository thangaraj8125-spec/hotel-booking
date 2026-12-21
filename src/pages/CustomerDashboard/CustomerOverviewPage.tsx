import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, CheckCircle2, Heart, Plane, XCircle } from 'lucide-react';
import { CustomerLayout } from './CustomerLayout';
import { useAuth } from '@/src/context/AuthContext';
import { listCustomerBookings } from '@/src/services/bookingService';
import { Booking } from '@/src/types';
import { formatDisplayDate, isUpcomingStay } from '@/src/utils/dateUtils';
import { formatCurrency } from '@/src/utils/pricing';
import { BookingStatusBadge } from '@/src/components/common/StatusBadge';

export const CustomerOverviewPage: React.FC = () => {
  const { firebaseUser, profile, favouriteIds } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseUser) return;
    listCustomerBookings(firebaseUser.uid)
      .then(setBookings)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [firebaseUser]);

  const upcomingCount = bookings.filter((b) => isUpcomingStay(b.checkInDate, b.bookingStatus)).length;
  const completedCount = bookings.filter((b) => b.bookingStatus === 'completed').length;
  const cancelledCount = bookings.filter(
    (b) => b.bookingStatus === 'cancelled' || b.bookingStatus === 'rejected'
  ).length;

  const stats = [
    { label: 'Total Bookings', value: bookings.length, icon: CalendarDays, tone: 'text-slate-900' },
    { label: 'Upcoming Stays', value: upcomingCount, icon: Plane, tone: 'text-amber-700' },
    { label: 'Completed Stays', value: completedCount, icon: CheckCircle2, tone: 'text-emerald-700' },
    { label: 'Cancelled', value: cancelledCount, icon: XCircle, tone: 'text-slate-500' },
  ];

  return (
    <CustomerLayout
      title={`Welcome back, ${profile?.fullName?.split(' ')[0] || 'Traveler'}`}
      subtitle="Manage your reservations, favourites, and account settings."
      headerAction={
        <Link
          to="/hotels"
          className="gold-btn px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          Book a Stay
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white rounded-2xl border border-slate-200/80 p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-slate-500">{item.label}</span>
                  <Icon className="w-4 h-4 text-slate-400" />
                </div>
                <p className={`text-2xl font-bold tabular-nums ${item.tone}`}>
                  {loading ? '—' : item.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 font-sans">Recent Bookings</h2>
              <Link
                to="/dashboard/bookings"
                className="text-xs font-semibold text-amber-700 hover:underline"
              >
                View all
              </Link>
            </div>

            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading bookings...</div>
            ) : bookings.length === 0 ? (
              <div className="p-10 text-center">
                <CalendarDays className="w-9 h-9 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-900">No bookings yet</p>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Explore our curated resorts and book your first getaway.
                </p>
                <Link to="/hotels" className="gold-btn px-5 py-2 rounded-full text-xs font-semibold">
                  Explore Hotels
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {bookings.slice(0, 5).map((b) => (
                  <Link
                    key={b.bookingId}
                    to={`/dashboard/bookings/${b.bookingId}`}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {b.hotelName || b.hotelId}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                        {b.roomType} · {formatDisplayDate(b.checkInDate)} →{' '}
                        {formatDisplayDate(b.checkOutDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatCurrency(b.totalAmount)}
                      </span>
                      <BookingStatusBadge status={b.bookingStatus} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center mb-3">
                <Heart className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900 font-sans">Saved Favourites</h2>
              <p className="text-sm text-slate-600 mt-1 tabular-nums">
                You have saved <strong>{favouriteIds.length}</strong> propert
                {favouriteIds.length === 1 ? 'y' : 'ies'} for future trips.
              </p>
            </div>
            <Link
              to="/dashboard/favourites"
              className="mt-5 inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full border border-slate-200 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Open Favourites
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};
