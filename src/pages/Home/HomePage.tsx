import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronDown,
  Headphones,
  Mail,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  CheckCircle2,
  Database,
} from 'lucide-react';
import { toast } from 'sonner';
import { HotelCard } from '@/src/components/hotel/HotelCard';
import { HotelCardSkeleton } from '@/src/components/common/LoadingSkeleton';
import { SmartImage } from '@/src/components/common/SmartImage';
import { useHotelsCatalog } from '@/src/hooks/useHotelsCatalog';
import { useAuth } from '@/src/context/AuthContext';
import { seedDemoCatalog } from '@/src/services/seedService';
import { subscribeNewsletter } from '@/src/services/miscService';
import { getPlatformSettings, PlatformSettings } from '@/src/services/adminService';
import { newsletterSchema } from '@/src/utils/validation';
import { defaultCheckOutISO, tomorrowISO } from '@/src/utils/dateUtils';
import { IMAGES } from '@/src/utils/images';

const DESTINATIONS = [
  { name: 'Ooty', state: 'Tamil Nadu', tagline: 'Misty Nilgiri estates', image: IMAGES.mountainRetreat },
  { name: 'Kodaikanal', state: 'Tamil Nadu', tagline: 'Pine-clad ridges', image: IMAGES.overwaterVilla },
  { name: 'Chennai', state: 'Tamil Nadu', tagline: 'Heritage & coast', image: IMAGES.heritagePalace },
  { name: 'Coimbatore', state: 'Tamil Nadu', tagline: 'Foothill retreats', image: IMAGES.luxurySuite },
  { name: 'Bengaluru', state: 'Karnataka', tagline: 'Garden city suites', image: IMAGES.heroPool },
  { name: 'Goa', state: 'Goa', tagline: 'Sunlit coastal escapes', image: IMAGES.beachOcean },
];

const EXCLUSIVE_OFFERS = [
  {
    id: 'summer-escape',
    discount: '25% OFF',
    title: 'Summer Escape Package',
    description: 'Enjoy a complimentary night and daily breakfast across hill & coastal resorts.',
    expiry: 'Expires Aug 31',
    image: IMAGES.beachOcean,
    query: 'sort=recommended',
  },
  {
    id: 'romantic-getaway',
    discount: '20% OFF',
    title: 'Romantic Getaway',
    description: 'Curated couples package including private dinner and Ayurvedic spa ritual.',
    expiry: 'Expires Sep 20',
    image: IMAGES.overwaterVilla,
    query: 'propertyType=Resort',
  },
  {
    id: 'early-bird',
    discount: '20% OFF',
    title: 'Early Bird Special',
    description: 'Book 30+ days in advance and save on luxury suites and heritage stays.',
    expiry: 'Expires Aug 31',
    image: IMAGES.heritagePalace,
    query: 'sort=rating_desc',
  },
];

const TESTIMONIALS = [
  {
    name: 'Ananya Nair',
    location: 'Bengaluru, India',
    quote:
      'I have used many booking platforms before, but none compare to the calm experience and curated hillside stays QuickStay delivers every trip.',
    initials: 'AN',
  },
  {
    name: 'Karthik Sundaram',
    location: 'Chennai, India',
    quote:
      'Booking our Ooty family villa took under two minutes. Transparent GST breakdown, instant confirmation, and zero surprises at check-in.',
    initials: 'KS',
  },
  {
    name: 'Meera Krishnan',
    location: 'Kochi, India',
    quote:
      'Ocean Breeze Resort in South Goa looked even better in person than in the gallery. QuickStay makes weekend planning effortless.',
    initials: 'MK',
  },
];

const WHY_CHOOSE = [
  {
    icon: Sparkles,
    title: 'Easy Booking',
    description: 'Search live inventory, compare room categories, and reserve in minutes.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Properties',
    description: 'Every resort, villa, and heritage stay is vetted for comfort and transparency.',
  },
  {
    icon: CheckCircle2,
    title: 'Secure Reservations',
    description: 'Atomic Firestore transactions prevent double bookings across every room night.',
  },
  {
    icon: Star,
    title: 'Best Stay Experience',
    description: 'Curated destinations from misty South Indian hills to serene coastal shores.',
  },
  {
    icon: Headphones,
    title: 'Dedicated Support',
    description: 'Responsive concierge assistance before check-in, during your stay, and after.',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { firebaseUser, isAdmin } = useAuth();
  const { hotels, loading, isPreview, reload } = useHotelsCatalog();

  const [destination, setDestination] = useState('');
  const [checkIn, setCheckIn] = useState(tomorrowISO());
  const [checkOut, setCheckOut] = useState(defaultCheckOutISO());
  const [guests, setGuests] = useState(2);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings | null>(null);

  useEffect(() => {
    getPlatformSettings().then(setPlatformSettings).catch(() => {});
  }, []);

  const featuredHotels = hotels.slice(0, 4);
  const activeTestimonial = TESTIMONIALS[testimonialIdx];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination.trim()) params.set('destination', destination.trim());
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (guests) params.set('guests', String(guests));
    navigate(`/hotels?${params.toString()}`);
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = newsletterSchema.safeParse({ email: newsletterEmail });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || 'Enter a valid email');
      return;
    }
    setNewsletterLoading(true);
    try {
      await subscribeNewsletter(parsed.data.email);
      toast.success('Subscribed! Watch your inbox for curated offers.');
      setNewsletterEmail('');
    } catch {
      toast.error('Could not subscribe right now. Please try again.');
    } finally {
      setNewsletterLoading(false);
    }
  };

  const handleSeed = async () => {
    if (!firebaseUser || !isAdmin) return;
    setSeeding(true);
    try {
      const res = await seedDemoCatalog(firebaseUser.uid);
      if (res.hotels > 0) {
        toast.success(`Seeded ${res.hotels} hotels and ${res.rooms} rooms into Firestore!`);
      } else {
        toast.info('Catalog is already seeded in Firestore.');
      }
      await reload();
    } catch (err) {
      console.error(err);
      toast.error('Could not seed demo catalog. Check Firestore rules and try again.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Platform announcement / maintenance notice */}
      {platformSettings?.maintenanceMode && (
        <div className="bg-slate-900 text-amber-200 px-4 py-2 text-center text-xs font-medium">
          Scheduled maintenance notice — browsing remains available while some booking updates may pause briefly.
        </div>
      )}
      {!platformSettings?.maintenanceMode && platformSettings?.announcementBanner && (
        <div className="bg-amber-100/80 border-b border-amber-200 text-amber-950 px-4 py-2 text-center text-xs font-medium">
          {platformSettings.announcementBanner}
        </div>
      )}

      {/* Admin first-run seed notice when Firestore catalog is empty */}
      {isPreview && isAdmin && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2 text-amber-900">
              <Database className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Your Firestore catalog is empty — currently showing preview stays. Seed the 8 demo
                properties (24 rooms) to enable live bookings and favourites.
              </span>
            </div>
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="gold-btn px-4 py-1.5 rounded-full text-xs font-semibold shrink-0 disabled:opacity-60"
            >
              {seeding ? 'Seeding...' : 'Initialize Firestore Catalog'}
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative -mt-16 pt-16 min-h-[600px] lg:min-h-[660px] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <SmartImage
            src={IMAGES.heroPool}
            alt="Sunlit luxury tropical infinity pool villa"
            className="w-full h-full object-cover object-right"
          />
          <div className="absolute inset-0 hero-veil" />
        </div>

        <div className="relative max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs font-bold tracking-[0.14em] uppercase text-[#E5A21A]">
                The Ultimate Hotel Experience
              </span>
              <span className="h-[1.5px] w-16 bg-[#F5B72F]" aria-hidden="true" />
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[58px] font-bold text-slate-900 leading-[1.1] tracking-tight">
              Find Your Perfect Stay.{' '}
              <span className="text-[#F5B72F]">Destination</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-700 leading-relaxed max-w-xl">
              Unparalleled luxury and comfort await across South India’s finest hill retreats,
              heritage palaces, and serene coastal resorts. Start your journey today.
            </p>
          </div>

          {/* Floating Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-10 bg-white rounded-3xl lg:rounded-full shadow-[0_14px_40px_rgba(15,23,42,0.12)] border border-slate-100 p-3 sm:p-2.5 lg:pl-6 max-w-5xl"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_0.85fr_auto] gap-3 lg:gap-0 items-center">
              {/* Destination */}
              <div className="flex items-center gap-3 px-3 py-1.5 lg:border-r lg:border-slate-200">
                <MapPin className="w-5 h-5 text-slate-800 shrink-0" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="hero-dest" className="block text-[11px] font-medium text-slate-500">
                    Destination
                  </label>
                  <select
                    id="hero-dest"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-none cursor-pointer pr-2"
                  >
                    <option value="">All Destinations</option>
                    {DESTINATIONS.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                    <option value="Yercaud">Yercaud</option>
                    <option value="Munnar">Munnar</option>
                  </select>
                </div>
              </div>

              {/* Check-in */}
              <div className="flex items-center gap-3 px-3 py-1.5 lg:border-r lg:border-slate-200">
                <Calendar className="w-5 h-5 text-slate-800 shrink-0" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="hero-checkin" className="block text-[11px] font-medium text-slate-500">
                    Check in
                  </label>
                  <input
                    id="hero-checkin"
                    type="date"
                    value={checkIn}
                    min={tomorrowISO()}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              {/* Check-out */}
              <div className="flex items-center gap-3 px-3 py-1.5 lg:border-r lg:border-slate-200">
                <Calendar className="w-5 h-5 text-slate-800 shrink-0" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="hero-checkout" className="block text-[11px] font-medium text-slate-500">
                    Check out
                  </label>
                  <input
                    id="hero-checkout"
                    type="date"
                    value={checkOut}
                    min={checkIn}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              {/* Guests */}
              <div className="flex items-center gap-3 px-3 py-1.5">
                <Users className="w-5 h-5 text-slate-800 shrink-0" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="hero-guests" className="block text-[11px] font-medium text-slate-500">
                    Guests
                  </label>
                  <div className="relative flex items-center">
                    <select
                      id="hero-guests"
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full appearance-none bg-transparent text-sm font-bold text-slate-900 focus:outline-none pr-5 cursor-pointer tabular-nums"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-0" />
                  </div>
                </div>
              </div>

              {/* Search CTA */}
              <button
                type="submit"
                className="gold-btn sm:col-span-2 lg:col-span-1 h-12 lg:h-[52px] px-7 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4" />
                Search Hotels
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Featured Hotels */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <div className="flex items-center gap-4">
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
                Featured Hotels
              </h2>
              <span className="hidden sm:block h-[1.5px] w-24 bg-[#F5B72F]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-sm text-slate-600 max-w-xl">
              Discover our handpicked selection of exceptional properties offering unparalleled
              luxury and unforgettable experiences.
            </p>
          </div>
          <Link
            to="/hotels"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-800/80 text-sm font-medium text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            View All Hotels
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <HotelCardSkeleton key={i} />
            ))}
          </div>
        ) : featuredHotels.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredHotels.map((hotel) => (
              <HotelCard key={hotel.hotelId} hotel={hotel} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
            <p className="text-sm text-slate-600">No properties are currently published.</p>
          </div>
        )}
      </section>

      {/* Featured Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
        <div className="flex items-center gap-4 mb-2">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
            Featured Destinations
          </h2>
          <span className="hidden sm:block h-[1.5px] w-20 bg-[#F5B72F]" aria-hidden="true" />
        </div>
        <p className="text-sm text-slate-600 mb-8 max-w-xl">
          Explore our most sought-after hill stations, coastal havens, and cultural capitals.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {DESTINATIONS.map((dest) => (
            <Link
              key={dest.name}
              to={`/hotels?destination=${encodeURIComponent(dest.name)}`}
              className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-slate-100 card-hover"
            >
              <SmartImage
                src={dest.image}
                alt={dest.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent p-4 flex flex-col justify-end">
                <h3 className="text-base font-bold text-white leading-tight">{dest.name}</h3>
                <p className="text-xs text-white/80 mt-0.5">{dest.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Exclusive Offers (Figma signature 3-card row) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <div className="flex items-center gap-4">
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
                Exclusive Offers
              </h2>
              <span className="hidden sm:block h-[1.5px] w-24 bg-[#F5B72F]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-sm text-slate-600 max-w-xl">
              Take advantage of our limited-time seasonal packages and special rates to enhance your
              stay.
            </p>
          </div>
          <Link
            to="/hotels"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-800/80 text-sm font-medium text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            View All Offers
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {EXCLUSIVE_OFFERS.map((offer) => (
            <div
              key={offer.id}
              className="relative rounded-2xl overflow-hidden min-h-[225px] flex flex-col justify-between p-6 border border-slate-200/60 card-hover"
            >
              <SmartImage
                src={offer.image}
                alt={offer.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(95deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.78) 52%, rgba(255,255,255,0.22) 100%)',
                }}
              />
              <div className="relative max-w-[75%]">
                <p className="text-2xl font-extrabold text-slate-900 tracking-tight tabular-nums">
                  {offer.discount}
                </p>
                <h3 className="text-base font-bold text-slate-900 mt-1">{offer.title}</h3>
                <p className="text-xs text-slate-700 leading-relaxed mt-2">{offer.description}</p>
              </div>
              <div className="relative flex items-center justify-between gap-2 pt-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <Calendar className="w-3.5 h-3.5 text-[#D99B16]" />
                  {offer.expiry}
                </span>
                <Link
                  to={`/hotels?${offer.query}`}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-xs font-semibold text-slate-900 shadow-sm hover:bg-amber-50 transition-colors whitespace-nowrap"
                >
                  View Offers
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose QuickStay */}
      <section className="bg-slate-50/70 border-y border-slate-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-10">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
              Why Choose QuickStay?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Designed for calm, trustworthy travel planning from discovery to check-out.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {WHY_CHOOSE.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100/80 text-amber-800 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* What Our Guests Say */}
      <section className="relative overflow-hidden border-b border-slate-100">
        <div className="absolute inset-0 pointer-events-none">
          <SmartImage
            src={IMAGES.luxurySuite}
            alt=""
            className="w-full h-full object-cover object-right opacity-35"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.92) 48%, rgba(255,255,255,0.55) 100%)',
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
            What Our Guests Say
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-lg">
            Discover why discerning travelers choose QuickStay for their luxury accommodations.
          </p>

          <div className="mt-10 flex flex-col lg:flex-row lg:items-center gap-8">
            <div className="flex items-center gap-4 shrink-0 lg:pr-8 lg:border-r lg:border-slate-300">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-200 to-amber-400 text-slate-900 font-serif text-xl font-bold flex items-center justify-center shadow-sm">
                {activeTestimonial.initials}
              </div>
              <div>
                <p className="text-base font-bold text-slate-900">{activeTestimonial.name}</p>
                <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" />
                  {activeTestimonial.location}
                </p>
                <div className="flex items-center gap-0.5 mt-1.5" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#F5B72F] text-[#F5B72F]" />
                  ))}
                </div>
              </div>
            </div>

            <blockquote className="flex-1 text-lg sm:text-xl italic font-serif text-slate-800 leading-relaxed max-w-2xl">
              “{activeTestimonial.quote}”
            </blockquote>

            <div className="flex items-center gap-3 shrink-0 self-start lg:self-end">
              <button
                onClick={() =>
                  setTestimonialIdx((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
                }
                aria-label="Previous testimonial"
                className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-slate-800 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length)}
                aria-label="Next testimonial"
                className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-slate-800 transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 lg:justify-end">
            {TESTIMONIALS.map((t, idx) => (
              <button
                key={t.name}
                onClick={() => setTestimonialIdx(idx)}
                aria-label={`View testimonial from ${t.name}`}
                className={`h-2 rounded-full transition-all ${
                  idx === testimonialIdx ? 'w-6 bg-[#F5B72F]' : 'w-2 bg-slate-300'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Stay Inspired Newsletter Banner (Figma signature band) */}
      <section id="stay-inspired" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div
          className="rounded-3xl border border-amber-100 px-6 sm:px-10 py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          style={{
            background:
              'linear-gradient(100deg, #FDF6E4 0%, #FFFBF0 45%, #EBF4FB 100%)',
          }}
        >
          <div className="flex items-start sm:items-center gap-4 max-w-md">
            <div className="w-12 h-12 rounded-2xl bg-[#FBD266] flex items-center justify-center text-slate-900 shadow-xs shrink-0">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-sans text-xl font-bold text-slate-900">Stay Inspired</h2>
              <p className="text-sm text-slate-600 mt-0.5 leading-snug">
                Join our newsletter and be the first to discover new destinations, exclusive offers,
                and travel inspiration.
              </p>
            </div>
          </div>

          <div className="w-full lg:max-w-md">
            <form onSubmit={handleNewsletter} className="flex items-center bg-white rounded-full p-1.5 shadow-sm border border-slate-200/70">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 min-w-0 bg-transparent px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                required
              />
              <button
                type="submit"
                disabled={newsletterLoading}
                className="gold-btn px-6 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                {newsletterLoading ? 'Saving...' : 'Subscribe'}
              </button>
            </form>
            <p className="text-[11px] text-slate-500 mt-2 pl-4">
              By subscribing, you agree to our Privacy Policy and consent to receive updates.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
