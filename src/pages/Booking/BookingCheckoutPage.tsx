import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { SmartImage } from '@/src/components/common/SmartImage';
import { getHotelById } from '@/src/services/hotelService';
import { getRoomAvailableInventory, getRoomById, listRoomsByHotel } from '@/src/services/roomService';
import { createAtomicBooking } from '@/src/services/bookingService';
import { processDemoPayment } from '@/src/services/paymentService';
import { Hotel, Room } from '@/src/types';
import { bookingGuestSchema } from '@/src/utils/validation';
import {
  calculateNights,
  defaultCheckOutISO,
  formatDisplayDate,
  tomorrowISO,
} from '@/src/utils/dateUtils';
import { calculatePriceBreakdown, formatCurrency } from '@/src/utils/pricing';
import { useAuth } from '@/src/context/AuthContext';

type GuestFormValues = {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests?: string;
};

export const BookingCheckoutPage: React.FC = () => {
  const { hotelId } = useParams<{ hotelId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { firebaseUser, profile } = useAuth();

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [availableCount, setAvailableCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || tomorrowISO());
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || defaultCheckOutISO());
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 2);
  const [numRooms, setNumRooms] = useState(Number(searchParams.get('rooms')) || 1);
  const [paymentOutcome, setPaymentOutcome] = useState<
    'demo_success' | 'demo_pending' | 'demo_failed'
  >('demo_success');

  const nights = calculateNights(checkIn, checkOut);
  const breakdown = calculatePriceBreakdown(room?.pricePerNight ?? 0, numRooms, Math.max(1, nights));

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<GuestFormValues>({
    resolver: zodResolver(bookingGuestSchema),
    defaultValues: {
      guestName: profile?.fullName || '',
      guestEmail: firebaseUser?.email || '',
      guestPhone: profile?.phone || '',
      specialRequests: '',
    },
  });

  useEffect(() => {
    if (profile?.fullName) setValue('guestName', profile.fullName);
    if (firebaseUser?.email) setValue('guestEmail', firebaseUser.email);
    if (profile?.phone) setValue('guestPhone', profile.phone);
  }, [profile, firebaseUser, setValue]);

  useEffect(() => {
    if (!hotelId) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const fetchedHotel = await getHotelById(hotelId);
        const requestedRoomId = searchParams.get('roomId');
        let fetchedRoom: Room | null = null;
        if (requestedRoomId) {
          fetchedRoom = await getRoomById(requestedRoomId);
        }
        if (!fetchedRoom && fetchedHotel) {
          const allRooms = await listRoomsByHotel(hotelId);
          fetchedRoom = allRooms[0] || null;
        }
        if (active) {
          setHotel(fetchedHotel);
          setRoom(fetchedRoom);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load reservation details.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [hotelId, searchParams]);

  useEffect(() => {
    if (!room || nights <= 0) return;
    getRoomAvailableInventory(room, checkIn, checkOut)
      .then(setAvailableCount)
      .catch(console.error);
  }, [room, checkIn, checkOut, nights]);

  const onSubmit = async (values: GuestFormValues) => {
    if (!firebaseUser || !hotel || !room) return;
    if (nights <= 0) {
      toast.error('Check-out date must be after check-in date.');
      return;
    }
    if (paymentOutcome !== 'demo_failed' && numRooms > availableCount) {
      toast.error(`Only ${availableCount} room${availableCount === 1 ? '' : 's'} left for these dates.`);
      return;
    }

    setProcessing(true);
    try {
      const paymentResult = await processDemoPayment(paymentOutcome);

      const booking = await createAtomicBooking(firebaseUser.uid, {
        hotelId: hotel.hotelId,
        roomId: room.roomId,
        guestName: values.guestName,
        guestEmail: values.guestEmail,
        guestPhone: values.guestPhone,
        specialRequests: values.specialRequests,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        numberOfGuests: guests,
        numberOfRooms: numRooms,
        paymentOutcome: paymentResult.status,
      });

      if (paymentResult.status === 'demo_failed') {
        toast.error(paymentResult.message);
      } else if (paymentResult.status === 'demo_pending') {
        toast.success('Reservation created (pending check-in payment).');
      } else {
        toast.success('Booking confirmed in Demo Payment Mode!');
      }

      navigate(`/booking/confirmation/${booking.bookingId}`, { replace: true });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Booking failed. Please try again.';
      toast.error(msg.startsWith('{') ? 'Permission error while saving booking. Please check Firestore rules.' : msg);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-16 text-center text-sm text-slate-500">
        Preparing your booking summary...
      </div>
    );
  }

  if (!hotel || !room) {
    return (
      <div className="max-w-lg mx-auto px-6 py-20 text-center">
        <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
        <h1 className="font-serif text-2xl font-bold text-slate-900">Room unavailable</h1>
        <p className="text-sm text-slate-600 mt-2 mb-6">
          This hotel or room is not yet published in Firestore. Choose an active property to book.
        </p>
        <Link to="/hotels" className="gold-btn px-6 py-2.5 rounded-full text-sm font-semibold">
          Explore Hotels
        </Link>
      </div>
    );
  }

  const maxGuestsAllowed = room.maxGuests * numRooms;

  return (
    <div className="bg-slate-50/60 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to={`/hotels/${hotel.hotelId}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {hotel.name}
        </Link>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 mb-2">
          Complete Your Reservation
        </h1>
        <p className="text-sm text-slate-600 mb-8">
          Room availability and pricing are verified atomically against Firestore at submission.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Checkout Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Stay Dates */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6">
              <h2 className="text-base font-bold text-slate-900 mb-4 font-sans">1. Stay Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Check-in date
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    min={tomorrowISO()}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm tabular-nums focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Check-out date
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm tabular-nums focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Number of rooms ({availableCount} available)
                  </label>
                  <select
                    value={numRooms}
                    onChange={(e) => setNumRooms(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:border-amber-400 focus:outline-none"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>{n} {n === 1 ? 'Room' : 'Rooms'}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Number of guests (max {maxGuestsAllowed})
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:border-amber-400 focus:outline-none"
                  >
                    {Array.from({ length: Math.min(12, maxGuestsAllowed) }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Guest Information */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900 font-sans">2. Guest Information</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Primary guest name
                  </label>
                  <input
                    type="text"
                    {...register('guestName')}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
                  />
                  {errors.guestName && (
                    <p className="text-xs text-rose-600 mt-1">{errors.guestName.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone number
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    {...register('guestPhone')}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
                  />
                  {errors.guestPhone && (
                    <p className="text-xs text-rose-600 mt-1">{errors.guestPhone.message}</p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirmation email
                </label>
                <input
                  type="email"
                  {...register('guestEmail')}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
                />
                {errors.guestEmail && (
                  <p className="text-xs text-rose-600 mt-1">{errors.guestEmail.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Special requests (optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Early check-in, vegetarian breakfast, quiet floor..."
                  {...register('specialRequests')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none resize-none"
                />
              </div>
            </section>

            {/* Demo Payment Mode */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 inline-flex items-center gap-2 font-sans">
                  <CreditCard className="w-4 h-4 text-[#D99B16]" />
                  3. Payment (Demo Mode)
                </h2>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">
                  No real charge
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Live Razorpay keys are not configured in this environment. Choose a simulated
                payment outcome below to test the reservation workflow and inventory safety.
              </p>

              <div className="space-y-2.5">
                {[
                  {
                    id: 'demo_success',
                    title: 'Simulate Paid Reservation (Demo Paid)',
                    desc: 'Reserves room inventory atomically and sets booking status to Confirmed.',
                  },
                  {
                    id: 'demo_pending',
                    title: 'Pay at Property (Pending Payment)',
                    desc: 'Holds room inventory and awaits host approval & payment at check-in.',
                  },
                  {
                    id: 'demo_failed',
                    title: 'Simulate Failed Payment (Test Guard)',
                    desc: 'Records failed transaction with zero inventory deducted and Cancelled status.',
                  },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                      paymentOutcome === opt.id
                        ? 'border-amber-400 bg-amber-50/40'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentOutcome"
                      checked={paymentOutcome === opt.id}
                      onChange={() => setPaymentOutcome(opt.id as typeof paymentOutcome)}
                      className="mt-1 accent-[#F5B72F]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{opt.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </section>
          </div>

          {/* Right Price Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
              <div className="flex gap-4 p-5 border-b border-slate-100">
                <div className="w-24 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <SmartImage
                    src={room.images[0] || hotel.images[0]}
                    alt={hotel.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-amber-700">{room.roomType}</p>
                  <h3 className="text-base font-bold text-slate-900 truncate">{hotel.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {hotel.location}
                  </p>
                  <p className="text-xs font-medium text-slate-700 mt-1">{room.name}</p>
                </div>
              </div>

              <div className="p-5 space-y-3 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    Stay Dates
                  </span>
                  <span className="font-medium text-slate-900 tabular-nums">
                    {formatDisplayDate(checkIn)} – {formatDisplayDate(checkOut)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-slate-400" />
                    Allocation
                  </span>
                  <span className="font-medium text-slate-900 tabular-nums">
                    {numRooms} room{numRooms === 1 ? '' : 's'} · {guests} guest{guests === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="pt-4 mt-2 border-t border-slate-100 space-y-2.5 tabular-nums">
                  <div className="flex justify-between text-slate-600">
                    <span>
                      {formatCurrency(breakdown.pricePerNight)} × {breakdown.numberOfRooms} room ×{' '}
                      {breakdown.numberOfNights} night{breakdown.numberOfNights === 1 ? '' : 's'}
                    </span>
                    <span className="text-slate-900">{formatCurrency(breakdown.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Taxes & GST ({Math.round(breakdown.taxRate * 100)}%)</span>
                    <span className="text-slate-900">{formatCurrency(breakdown.taxes)}</span>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                    <span className="text-base font-bold text-slate-900">Total Amount</span>
                    <span className="text-2xl font-bold text-slate-900">
                      {formatCurrency(breakdown.totalAmount)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={processing || nights <= 0}
                  className="gold-btn w-full h-12 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 mt-4 disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" />
                  {processing
                    ? 'Confirming Reservation...'
                    : paymentOutcome === 'demo_failed'
                    ? 'Run Failed Payment Test'
                    : `Confirm Booking · ${formatCurrency(breakdown.totalAmount)}`}
                </button>

                <div className="pt-3 space-y-1.5 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Atomic transaction prevents overlapping overbooking
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Free cancellation prior to check-in date
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
};
