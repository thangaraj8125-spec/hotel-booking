import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { SmartImage } from '@/src/components/common/SmartImage';
import { getHotelById } from '@/src/services/hotelService';
import { getRoomAvailableInventory, listRoomsByHotel } from '@/src/services/roomService';
import { listHotelReviews } from '@/src/services/reviewService';
import { getPreviewCatalog } from '@/src/services/seedService';
import { Hotel, Review, Room } from '@/src/types';
import {
  calculateNights,
  defaultCheckOutISO,
  formatTimestamp,
  tomorrowISO,
} from '@/src/utils/dateUtils';
import { calculatePriceBreakdown, formatCurrency } from '@/src/utils/pricing';
import { useAuth } from '@/src/context/AuthContext';

export const HotelDetailsPage: React.FC = () => {
  const { hotelId } = useParams<{ hotelId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { favouriteIds, toggleFavourite } = useAuth();

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [availabilityMap, setAvailabilityMap] = useState<Record<string, number>>({});
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isPreviewDoc, setIsPreviewDoc] = useState(false);
  const [loading, setLoading] = useState(true);

  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || tomorrowISO());
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || defaultCheckOutISO());
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 2);
  const [numRooms, setNumRooms] = useState(Number(searchParams.get('rooms')) || 1);

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const nights = calculateNights(checkIn, checkOut);
  const isSaved = hotel ? favouriteIds.includes(hotel.hotelId) : false;

  useEffect(() => {
    if (!hotelId) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const fetched = await getHotelById(hotelId);
        if (fetched) {
          const [roomList, reviewList] = await Promise.all([
            listRoomsByHotel(hotelId),
            listHotelReviews(hotelId),
          ]);
          if (!active) return;
          setHotel(fetched);
          setRooms(roomList);
          setReviews(reviewList);
          setIsPreviewDoc(false);
        } else {
          const preview = getPreviewCatalog();
          const ph = preview.hotels.find((h) => h.hotelId === hotelId) || null;
          if (!active) return;
          setHotel(ph);
          setRooms(ph ? preview.rooms.filter((r) => r.hotelId === hotelId) : []);
          setReviews([]);
          setIsPreviewDoc(Boolean(ph));
        }
      } catch (err) {
        console.error(err);
        const preview = getPreviewCatalog();
        const ph = preview.hotels.find((h) => h.hotelId === hotelId) || null;
        if (active) {
          setHotel(ph);
          setRooms(ph ? preview.rooms.filter((r) => r.hotelId === hotelId) : []);
          setIsPreviewDoc(Boolean(ph));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [hotelId]);

  useEffect(() => {
    if (!rooms.length || isPreviewDoc || nights <= 0) {
      const defaults: Record<string, number> = {};
      rooms.forEach((r) => (defaults[r.roomId] = r.totalInventory));
      setAvailabilityMap(defaults);
      return;
    }
    let active = true;
    const loadAvail = async () => {
      const entries = await Promise.all(
        rooms.map(async (r) => {
          const avail = await getRoomAvailableInventory(r, checkIn, checkOut);
          return [r.roomId, avail] as const;
        })
      );
      if (active) {
        setAvailabilityMap(Object.fromEntries(entries));
      }
    };
    loadAvail().catch(console.error);
    return () => {
      active = false;
    };
  }, [rooms, checkIn, checkOut, nights, isPreviewDoc]);

  const galleryImages = React.useMemo(() => {
    if (!hotel) return [];
    const set = new Set<string>(hotel.images);
    rooms.forEach((r) => r.images.forEach((img) => set.add(img)));
    return Array.from(set);
  }, [hotel, rooms]);

  const handleSelectRoom = (room: Room) => {
    if (isPreviewDoc) {
      toast.info(
        'This property is in preview mode. Sign in as administrator and initialize the Firestore catalog to complete bookings.'
      );
      return;
    }
    if (nights <= 0) {
      toast.error('Check-out date must be after check-in date.');
      return;
    }
    const available = availabilityMap[room.roomId] ?? room.totalInventory;
    if (available < numRooms) {
      toast.error(`Only ${available} room${available === 1 ? '' : 's'} left for these dates.`);
      return;
    }
    const params = new URLSearchParams({
      roomId: room.roomId,
      checkIn,
      checkOut,
      guests: String(guests),
      rooms: String(numRooms),
    });
    navigate(`/booking/${hotel!.hotelId}?${params.toString()}`);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-96">
          <div className="md:col-span-2 bg-slate-200 rounded-2xl" />
          <div className="bg-slate-200 rounded-2xl hidden md:block" />
        </div>
        <div className="h-48 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-serif text-3xl font-bold text-slate-900">Property not found</h1>
        <p className="text-sm text-slate-600 mt-2 mb-6">
          This listing may have been removed or is temporarily unavailable.
        </p>
        <Link to="/hotels" className="gold-btn px-6 py-2.5 rounded-full text-sm font-semibold">
          Browse All Hotels
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/50 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/hotels"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to hotels
        </Link>

        {isPreviewDoc && (
          <div className="mb-5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
            Preview Mode — this property is not yet seeded into Firestore. Sign in as administrator
            to initialize the database catalog and unlock live reservations.
          </div>
        )}

        {/* Heading bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
              <span>{hotel.propertyType || 'Resort'}</span>
              <span aria-hidden="true">·</span>
              <span>{hotel.starRating}-Star Property</span>
              {hotel.badge && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-700">{hotel.badge}</span>
                </>
              )}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
              {hotel.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#D99B16]" />
                {hotel.address ? `${hotel.address}, ${hotel.location}` : hotel.location}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Star className="w-4 h-4 fill-[#F5B72F] text-[#F5B72F]" />
                <strong className="text-slate-900">
                  {(hotel.guestRating ?? hotel.starRating).toFixed(1)}
                </strong>
                ({reviews.length > 0 ? reviews.length : hotel.reviewCount ?? 0} reviews)
              </span>
            </div>
          </div>

          <button
            onClick={() => toggleFavourite(hotel.hotelId)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200 bg-white text-sm font-medium text-slate-800 hover:border-slate-300 self-start sm:self-auto"
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
            {isSaved ? 'Saved' : 'Save Hotel'}
          </button>
        </div>

        {/* Image Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-10">
          <button
            type="button"
            onClick={() => setLightboxIdx(0)}
            className="md:col-span-8 aspect-[16/10] md:aspect-[16/9] rounded-2xl overflow-hidden bg-slate-200 relative group"
          >
            <SmartImage
              src={galleryImages[0]}
              alt={hotel.name}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
            <span className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-slate-900/75 text-white text-xs font-medium inline-flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5" />
              View {galleryImages.length} photos
            </span>
          </button>
          <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-1 gap-3">
            {galleryImages.slice(1, 3).map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setLightboxIdx(i + 1)}
                className="aspect-[4/3] md:aspect-auto md:h-full rounded-2xl overflow-hidden bg-slate-200 group"
              >
                <SmartImage
                  src={img}
                  alt={`${hotel.name} gallery ${i + 2}`}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Content Split */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left main column */}
          <div className="lg:col-span-8 space-y-8">
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-bold text-slate-900 mb-3">
                About this property
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {hotel.description}
              </p>

              <div className="mt-7 pt-6 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-4">Property Amenities</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4">
                  {hotel.amenities.map((amenity) => (
                    <div key={amenity} className="flex items-center gap-2 text-sm text-slate-700">
                      <Check className="w-4 h-4 text-[#D99B16] shrink-0" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Available Rooms */}
            <section id="rooms" className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                    Available Rooms
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    {nights > 0
                      ? `Live availability checked for ${nights} night${nights === 1 ? '' : 's'} · ${numRooms} room${numRooms === 1 ? '' : 's'}`
                      : 'Select valid check-in and check-out dates'}
                  </p>
                </div>
              </div>

              {rooms.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                  No rooms are currently configured for this property.
                </div>
              ) : (
                rooms.map((room) => {
                  const available = availabilityMap[room.roomId] ?? room.totalInventory;
                  const soldOut = available < numRooms;
                  const capacityIssue = guests > room.maxGuests * numRooms;
                  const breakdown = calculatePriceBreakdown(
                    room.pricePerNight,
                    numRooms,
                    Math.max(1, nights)
                  );

                  return (
                    <div
                      key={room.roomId}
                      className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col sm:flex-row"
                    >
                      <div className="sm:w-64 shrink-0 aspect-[4/3] sm:aspect-auto bg-slate-100">
                        <SmartImage
                          src={room.images[0] || hotel.images[0]}
                          alt={room.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5 sm:p-6 flex-1 flex flex-col">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-medium text-amber-700">{room.roomType}</p>
                            <h3 className="text-lg font-bold text-slate-900 mt-0.5">{room.name}</h3>
                          </div>
                          <span
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                              soldOut
                                ? 'bg-rose-50 text-rose-700'
                                : available <= 2
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {soldOut
                              ? 'Sold out for dates'
                              : `${available} of ${room.totalInventory} left`}
                          </span>
                        </div>

                        <p className="text-sm text-slate-600 mt-2">{room.description}</p>

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-slate-400" />
                            Up to {room.maxGuests} guests
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                            {room.bedType}
                          </span>
                          {room.sizeSqFt && (
                            <span className="tabular-nums">{room.sizeSqFt} sq.ft</span>
                          )}
                        </div>

                        <p className="text-xs text-slate-500 mt-2.5">
                          {room.amenities.slice(0, 6).join(' · ')}
                        </p>

                        <div className="mt-auto pt-4 flex flex-wrap items-end justify-between gap-4 border-t border-slate-100">
                          <div>
                            <div className="flex items-baseline gap-1">
                              <span className="text-xl font-bold text-slate-900 tabular-nums">
                                {formatCurrency(room.pricePerNight)}
                              </span>
                              <span className="text-xs text-slate-500">/night per room</span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                              Est. total with {Math.round(breakdown.taxRate * 100)}% GST:{' '}
                              <strong className="text-slate-800">
                                {formatCurrency(breakdown.totalAmount)}
                              </strong>
                            </p>
                            {capacityIssue && (
                              <p className="text-xs text-amber-700 mt-1">
                                Add another room for {guests} guests.
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSelectRoom(room)}
                            disabled={soldOut || capacityIssue}
                            className="gold-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                          >
                            Select Room
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </section>

            {/* Policies & House Rules */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-bold text-slate-900 mb-4">
                Policies & Information
              </h2>
              <div className="grid sm:grid-cols-2 gap-6 mb-5">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-[#D99B16]" />
                  <div>
                    <p className="text-xs text-slate-500">Check-in</p>
                    <p className="text-sm font-semibold text-slate-900 tabular-nums">
                      From {hotel.checkInTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-[#D99B16]" />
                  <div>
                    <p className="text-xs text-slate-500">Check-out</p>
                    <p className="text-sm font-semibold text-slate-900 tabular-nums">
                      Until {hotel.checkOutTime}
                    </p>
                  </div>
                </div>
              </div>
              {hotel.policies && hotel.policies.length > 0 && (
                <ul className="space-y-2 text-sm text-slate-600 pt-4 border-t border-slate-100">
                  {hotel.policies.map((p) => (
                    <li key={p} className="flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Guest Reviews */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-bold text-slate-900 mb-2">Guest Reviews</h2>
              <p className="text-sm text-slate-500 mb-6">
                Verified reviews from guests with completed QuickStay reservations.
              </p>

              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500 py-4 border-t border-slate-100">
                  No written guest reviews yet for this listing. Complete a stay to leave the first
                  verified review from your booking history.
                </p>
              ) : (
                <div className="space-y-5 divide-y divide-slate-100">
                  {reviews.map((rev) => (
                    <div key={rev.reviewId} className="pt-4 first:pt-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">{rev.customerName}</p>
                        <span className="text-xs text-slate-400">
                          {formatTimestamp(rev.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 my-1">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-[#F5B72F] text-[#F5B72F]" />
                        ))}
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right sticky reservation controls */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <div className="flex items-baseline justify-between mb-4">
                <div>
                  <span className="text-xs text-slate-500">From</span>
                  <p className="text-2xl font-bold text-slate-900 tabular-nums">
                    {formatCurrency(hotel.startingPrice)}
                    <span className="text-xs font-normal text-slate-500"> /night</span>
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-800">
                  <Star className="w-4 h-4 fill-[#F5B72F] text-[#F5B72F]" />
                  {(hotel.guestRating ?? hotel.starRating).toFixed(1)}
                </span>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Check-in
                    </label>
                    <input
                      type="date"
                      value={checkIn}
                      min={tomorrowISO()}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full h-10 px-2.5 rounded-xl border border-slate-200 text-xs font-medium tabular-nums focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Check-out
                    </label>
                    <input
                      type="date"
                      value={checkOut}
                      min={checkIn}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full h-10 px-2.5 rounded-xl border border-slate-200 text-xs font-medium tabular-nums focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Guests
                    </label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full h-10 px-2.5 rounded-xl border border-slate-200 text-xs font-medium bg-white focus:border-amber-400 focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                        <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Rooms
                    </label>
                    <select
                      value={numRooms}
                      onChange={(e) => setNumRooms(Number(e.target.value))}
                      className="w-full h-10 px-2.5 rounded-xl border border-slate-200 text-xs font-medium bg-white focus:border-amber-400 focus:outline-none"
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>{n} {n === 1 ? 'Room' : 'Rooms'}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Duration
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {nights > 0 ? `${nights} night${nights === 1 ? '' : 's'}` : 'Invalid dates'}
                  </span>
                </div>

                <a
                  href="#rooms"
                  className="gold-btn w-full h-11 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 mt-2"
                >
                  Choose a Room
                </a>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2.5 text-xs text-slate-600">
              <p className="text-sm font-bold text-slate-900">Property Contact</p>
              {hotel.contactNumber && (
                <p className="flex items-center gap-2 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {hotel.contactNumber}
                </p>
              )}
              {hotel.contactEmail && (
                <p className="flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {hotel.contactEmail}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/92 flex items-center justify-center p-4">
          <button
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 text-white hover:bg-white/25 flex items-center justify-center"
            aria-label="Close gallery"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            onClick={() =>
              setLightboxIdx((lightboxIdx - 1 + galleryImages.length) % galleryImages.length)
            }
            className="absolute left-4 sm:left-8 w-10 h-10 rounded-full bg-white/15 text-white hover:bg-white/25 flex items-center justify-center"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="max-w-4xl w-full max-h-[82vh] flex flex-col items-center">
            <SmartImage
              src={galleryImages[lightboxIdx]}
              alt={`${hotel.name} image ${lightboxIdx + 1}`}
              className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain"
            />
            <p className="text-xs text-white/75 mt-3 tabular-nums">
              {lightboxIdx + 1} / {galleryImages.length}
            </p>
          </div>
          <button
            onClick={() => setLightboxIdx((lightboxIdx + 1) % galleryImages.length)}
            className="absolute right-4 sm:right-8 w-10 h-10 rounded-full bg-white/15 text-white hover:bg-white/25 flex items-center justify-center"
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
