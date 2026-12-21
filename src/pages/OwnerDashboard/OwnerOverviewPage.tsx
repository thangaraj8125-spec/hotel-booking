import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  Clock,
  Database,
  IndianRupee,
  Plus,
} from 'lucide-react';
import { OwnerLayout } from './OwnerLayout';
import { useAuth } from '@/src/context/AuthContext';
import { listOwnerHotels } from '@/src/services/hotelService';
import { listOwnerRooms } from '@/src/services/roomService';
import { listOwnerBookings } from '@/src/services/bookingService';
import { isCatalogSeeded, seedDemoCatalog } from '@/src/services/seedService';
import { Booking, Hotel, Room } from '@/src/types';
import { formatCurrency } from '@/src/utils/pricing';
import { formatDisplayDate } from '@/src/utils/dateUtils';
import { BookingStatusBadge } from '@/src/components/common/StatusBadge';

export const OwnerOverviewPage: React.FC = () => {
  const { firebaseUser, isAdmin } = useAuth();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [seeded, setSeeded] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const [h, r, b, s] = await Promise.all([
        listOwnerHotels(firebaseUser.uid, isAdmin),
        listOwnerRooms(firebaseUser.uid, isAdmin),
        listOwnerBookings(firebaseUser.uid, isAdmin),
        isCatalogSeeded(),
      ]);
      setHotels(h);
      setRooms(r);
      setBookings(b);
      setSeeded(s);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load owner dashboard stats.');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSeed = async () => {
    if (!firebaseUser || !isAdmin) return;
    setSeeding(true);
    try {
      const res = await seedDemoCatalog(firebaseUser.uid);
      if (res.hotels > 0) {
        toast.success(`Successfully seeded ${res.hotels} hotels and ${res.rooms} rooms!`);
      } else {
        toast.info('Demo catalog is already seeded.');
      }
      await load();
    } catch (err) {
      console.error(err);
      toast.error('Failed to seed catalog. Please try again.');
    } finally {
      setSeeding(false);
    }
  };

  const pendingCount = bookings.filter((b) => b.bookingStatus === 'pending').length;
  const confirmedCount = bookings.filter(
    (b) => b.bookingStatus === 'confirmed' || b.bookingStatus === 'completed'
  ).length;
  const estimatedRevenue = bookings
    .filter((b) => b.bookingStatus === 'confirmed' || b.bookingStatus === 'completed')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const revenueByProperty = useMemo(() => {
    const map: Record<string, number> = {};
    bookings.forEach((b) => {
      if (b.bookingStatus === 'confirmed' || b.bookingStatus === 'completed') {
        const key = (b.hotelName || b.hotelId).split(' ').slice(0, 2).join(' ');
        map[key] = (map[key] || 0) + b.totalAmount;
      }
    });
    const rows = Object.entries(map).map(([name, revenue]) => ({ name, revenue }));
    if (rows.length > 0) return rows;
    return hotels.slice(0, 5).map((h) => ({
      name: h.city,
      revenue: 0,
    }));
  }, [bookings, hotels]);

  const stats = [
    { label: 'Properties', value: hotels.length, icon: Building2 },
    { label: 'Total Rooms', value: rooms.reduce((s, r) => s + r.totalInventory, 0), icon: BedDouble },
    { label: 'Total Bookings', value: bookings.length, icon: CalendarCheck },
    { label: 'Pending Approval', value: pendingCount, icon: Clock },
    { label: 'Confirmed Stays', value: confirmedCount, icon: CalendarCheck },
    { label: 'Est. Revenue', value: formatCurrency(estimatedRevenue), icon: IndianRupee },
  ];

  return (
    <OwnerLayout
      title="Owner Dashboard"
      subtitle="Monitor properties, inventory, bookings, and estimated revenue."
      headerAction={
        <Link
          to="/owner/properties/add"
          className="gold-btn px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Hotel
        </Link>
      }
    >
      <div className="space-y-6">
        {isAdmin && !seeded && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Database className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-bold text-amber-950">
                  Initialize QuickStay Demo Catalog
                </p>
                <p className="text-xs text-amber-800 mt-0.5">
                  Seed the 8 flagship Indian properties (Ooty, Kodaikanal, Chennai, Coimbatore,
                  Goa, Bengaluru, Yercaud, Munnar) with 24 rooms into Firestore once.
                </p>
              </div>
            </div>
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="gold-btn px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap disabled:opacity-60"
            >
              {seeding ? 'Seeding Catalog...' : 'Seed 8 Properties & 24 Rooms'}
            </button>
          </div>
        )}

        {/* KPI Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="bg-white rounded-2xl border border-slate-200/80 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-medium text-slate-500">{item.label}</span>
                  <Icon className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-lg font-bold text-slate-900 tabular-nums truncate">
                  {loading ? '—' : item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Chart + Recent Bookings */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 font-sans">Revenue by Property</h2>
                <p className="text-xs text-slate-500">Confirmed & completed reservations (INR)</p>
              </div>
              <Link to="/owner/earnings" className="text-xs font-semibold text-amber-700 hover:underline">
                Full report
              </Link>
            </div>
            <div className="h-64 w-full">
              {revenueByProperty.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  Add properties or receive bookings to populate revenue chart.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueByProperty}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="revenue" fill="#F5B72F" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 font-sans">Recent Reservations</h2>
              <Link to="/owner/bookings" className="text-xs font-semibold text-amber-700 hover:underline">
                Manage all
              </Link>
            </div>
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading...</div>
            ) : bookings.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                No guest bookings yet. Once customers reserve rooms, they will appear here.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {bookings.slice(0, 6).map((b) => (
                  <div key={b.bookingId} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{b.guestName}</p>
                      <p className="text-xs text-slate-500 truncate tabular-nums">
                        {b.hotelName} · {formatDisplayDate(b.checkInDate)}
                      </p>
                    </div>
                    <BookingStatusBadge status={b.bookingStatus} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </OwnerLayout>
  );
};
