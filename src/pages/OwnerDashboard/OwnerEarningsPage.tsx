import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { OwnerLayout } from './OwnerLayout';
import { useAuth } from '@/src/context/AuthContext';
import { listOwnerBookings } from '@/src/services/bookingService';
import { Booking } from '@/src/types';
import { formatCurrency } from '@/src/utils/pricing';

export const OwnerEarningsPage: React.FC = () => {
  const { firebaseUser, isAdmin } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseUser) return;
    listOwnerBookings(firebaseUser.uid, isAdmin)
      .then(setBookings)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [firebaseUser, isAdmin]);

  const confirmed = bookings.filter(
    (b) => b.bookingStatus === 'confirmed' || b.bookingStatus === 'completed'
  );
  const pendingValue = bookings
    .filter((b) => b.bookingStatus === 'pending')
    .reduce((s, b) => s + b.totalAmount, 0);
  const totalRevenue = confirmed.reduce((s, b) => s + b.totalAmount, 0);
  const totalTaxes = confirmed.reduce((s, b) => s + b.taxes, 0);

  const byProperty = useMemo(() => {
    const map: Record<string, { hotel: string; revenue: number; count: number }> = {};
    confirmed.forEach((b) => {
      const key = b.hotelName || b.hotelId;
      if (!map[key]) map[key] = { hotel: key, revenue: 0, count: 0 };
      map[key].revenue += b.totalAmount;
      map[key].count += 1;
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue);
  }, [confirmed]);

  return (
    <OwnerLayout
      title="Earnings & Revenue"
      subtitle="Estimated gross revenue, GST collected, and property-level breakdown."
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs text-slate-500">Confirmed Revenue (incl. GST)</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {loading ? '—' : formatCurrency(totalRevenue)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs text-slate-500">Pending Booking Value</p>
          <p className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">
            {loading ? '—' : formatCurrency(pendingValue)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs text-slate-500">GST Taxes Component</p>
          <p className="text-2xl font-bold text-slate-700 mt-1 tabular-nums">
            {loading ? '—' : formatCurrency(totalTaxes)}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 mb-6">
        <h2 className="text-sm font-bold text-slate-900 mb-4 font-sans">Revenue Breakdown</h2>
        <div className="h-72 w-full">
          {byProperty.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">
              No confirmed revenue recorded yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byProperty}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="hotel" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip formatter={(val) => formatCurrency(Number(val))} />
                <Bar dataKey="revenue" fill="#F5B72F" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Note: Transactions created in Demo Payment Mode are clearly flagged and represent simulated
        booking totals rather than live Razorpay settlements.
      </p>
    </OwnerLayout>
  );
};
