import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Grid2X2,
  List,
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
} from 'lucide-react';
import { HotelCard } from '@/src/components/hotel/HotelCard';
import { HotelCardSkeleton } from '@/src/components/common/LoadingSkeleton';
import { useHotelsCatalog } from '@/src/hooks/useHotelsCatalog';
import { filterAndSortHotels } from '@/src/services/hotelService';
import { PropertyType } from '@/src/types';
import { HOTEL_AMENITIES } from '@/src/utils/images';
import { defaultCheckOutISO, tomorrowISO } from '@/src/utils/dateUtils';
import { formatCurrency } from '@/src/utils/pricing';
import { SmartImage } from '@/src/components/common/SmartImage';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Star } from 'lucide-react';

const PROPERTY_TYPES: PropertyType[] = ['Resort', 'Hotel', 'Villa', 'Heritage', 'Boutique', 'Suites'];
const PAGE_SIZE = 6;

export const HotelsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { hotels, loading, isPreview } = useHotelsCatalog();

  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || tomorrowISO());
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || defaultCheckOutISO());
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 2);
  const [rooms, setRooms] = useState(Number(searchParams.get('rooms')) || 1);

  const [maxPrice, setMaxPrice] = useState(25000);
  const [minStarRating, setMinStarRating] = useState(0);
  const [minGuestRating, setMinGuestRating] = useState(0);
  const [selectedTypes, setSelectedTypes] = useState<PropertyType[]>(() => {
    const pt = searchParams.get('propertyType') as PropertyType | null;
    return pt && PROPERTY_TYPES.includes(pt) ? [pt] : [];
  });
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'recommended' | 'price_asc' | 'price_desc' | 'rating_desc'>(
    (searchParams.get('sort') as 'recommended' | 'price_asc' | 'price_desc' | 'rating_desc') ||
      'recommended'
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filteredHotels = useMemo(
    () =>
      filterAndSortHotels(hotels, {
        destination,
        checkIn,
        checkOut,
        guests,
        rooms,
        maxPrice,
        minStarRating,
        minGuestRating,
        propertyTypes: selectedTypes,
        amenities: selectedAmenities,
        sortBy,
      }),
    [
      hotels,
      destination,
      checkIn,
      checkOut,
      guests,
      rooms,
      maxPrice,
      minStarRating,
      minGuestRating,
      selectedTypes,
      selectedAmenities,
      sortBy,
    ]
  );

  const displayedHotels = filteredHotels.slice(0, visibleCount);
  const searchQueryString = new URLSearchParams({
    checkIn,
    checkOut,
    guests: String(guests),
    rooms: String(rooms),
  }).toString();

  const toggleType = (type: PropertyType) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
    setVisibleCount(PAGE_SIZE);
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
    setVisibleCount(PAGE_SIZE);
  };

  const clearFilters = () => {
    setDestination('');
    setMaxPrice(25000);
    setMinStarRating(0);
    setMinGuestRating(0);
    setSelectedTypes([]);
    setSelectedAmenities([]);
    setSortBy('recommended');
    setSearchParams({});
    setVisibleCount(PAGE_SIZE);
  };

  const applySearch = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (destination.trim()) next.set('destination', destination.trim());
    next.set('checkIn', checkIn);
    next.set('checkOut', checkOut);
    next.set('guests', String(guests));
    next.set('rooms', String(rooms));
    setSearchParams(next);
    setVisibleCount(PAGE_SIZE);
  };

  const renderFiltersContent = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 font-sans">Filters</h2>
        <button
          onClick={clearFilters}
          className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:underline"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Price range */}
      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-800">Max price per night</label>
          <span className="text-xs font-bold text-slate-900 tabular-nums">
            {formatCurrency(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={3000}
          max={25000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#F5B72F]"
        />
        <div className="flex justify-between text-[11px] text-slate-400 tabular-nums mt-1">
          <span>₹3,000</span>
          <span>₹25,000+</span>
        </div>
      </div>

      {/* Star rating */}
      <div className="pt-4 border-t border-slate-100">
        <p className="text-xs font-semibold text-slate-800 mb-2.5">Star Rating</p>
        <div className="flex flex-wrap gap-2">
          {[0, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setMinStarRating(star)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                minStarRating === star
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              {star === 0 ? 'Any' : `${star}★+`}
            </button>
          ))}
        </div>
      </div>

      {/* Guest rating */}
      <div className="pt-4 border-t border-slate-100">
        <p className="text-xs font-semibold text-slate-800 mb-2.5">Guest Rating</p>
        <div className="flex flex-wrap gap-2">
          {[0, 4.0, 4.5, 4.8].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => setMinGuestRating(rating)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors tabular-nums ${
                minGuestRating === rating
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              {rating === 0 ? 'Any' : `${rating}+`}
            </button>
          ))}
        </div>
      </div>

      {/* Property types */}
      <div className="pt-4 border-t border-slate-100">
        <p className="text-xs font-semibold text-slate-800 mb-2.5">Property Type</p>
        <div className="space-y-2">
          {PROPERTY_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedTypes.includes(type)}
                onChange={() => toggleType(type)}
                className="w-4 h-4 rounded accent-[#F5B72F]"
              />
              <span>{type}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div className="pt-4 border-t border-slate-100">
        <p className="text-xs font-semibold text-slate-800 mb-2.5">Amenities</p>
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {HOTEL_AMENITIES.slice(0, 10).map((amenity) => (
            <label
              key={amenity}
              className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedAmenities.includes(amenity)}
                onChange={() => toggleAmenity(amenity)}
                className="w-4 h-4 rounded accent-[#F5B72F]"
              />
              <span>{amenity}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-50/60 min-h-screen">
      {/* Top Search Bar Strip */}
      <div className="bg-white border-b border-slate-200/80 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <form onSubmit={applySearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_0.7fr_0.7fr_auto] gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Search city or hotel name..."
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>
            <input
              type="date"
              value={checkIn}
              min={tomorrowISO()}
              onChange={(e) => setCheckIn(e.target.value)}
              className="h-11 px-3 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none tabular-nums"
              aria-label="Check-in date"
            />
            <input
              type="date"
              value={checkOut}
              min={checkIn}
              onChange={(e) => setCheckOut(e.target.value)}
              className="h-11 px-3 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none tabular-nums"
              aria-label="Check-out date"
            />
            <select
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:border-amber-400 focus:outline-none"
              aria-label="Guests"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n} Guests</option>
              ))}
            </select>
            <select
              value={rooms}
              onChange={(e) => setRooms(Number(e.target.value))}
              className="h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:border-amber-400 focus:outline-none"
              aria-label="Rooms"
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? 'Room' : 'Rooms'}</option>
              ))}
            </select>
            <button
              type="submit"
              className="gold-btn h-11 px-6 rounded-xl text-sm font-semibold whitespace-nowrap"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isPreview && (
          <div className="mb-6 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
            Showing preview listings because the Firestore catalog has not been seeded yet. Sign in
            as an administrator to initialize the 8 demo properties in Firestore for live bookings.
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block w-72 shrink-0">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sticky top-24">
              {renderFiltersContent()}
            </div>
          </aside>

          {/* Listings Area */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                  {destination ? `Stays in ${destination}` : 'Explore All Hotels'}
                </h1>
                <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
                  {loading ? 'Loading properties...' : `${filteredHotels.length} properties found`}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters
                </button>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 focus:border-amber-400 focus:outline-none"
                  aria-label="Sort results"
                >
                  <option value="recommended">Recommended</option>
                  <option value="price_asc">Lowest Price</option>
                  <option value="price_desc">Highest Price</option>
                  <option value="rating_desc">Highest Rated</option>
                </select>

                <div className="hidden sm:flex items-center p-1 bg-white border border-slate-200 rounded-xl">
                  <button
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'}`}
                  >
                    <Grid2X2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    className={`p-1.5 rounded-lg ${viewMode === 'list' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'}`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <HotelCardSkeleton key={i} />
                ))}
              </div>
            ) : displayedHotels.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-slate-900">No hotels match your filters</h3>
                <p className="text-sm text-slate-500 mt-1 mb-5">
                  Try clearing a few filters or exploring another destination.
                </p>
                <button
                  onClick={clearFilters}
                  className="gold-btn px-5 py-2.5 rounded-full text-sm font-semibold"
                >
                  Clear All Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {displayedHotels.map((hotel) => (
                  <HotelCard
                    key={hotel.hotelId}
                    hotel={hotel}
                    searchQuery={searchQueryString}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {displayedHotels.map((hotel) => (
                  <article
                    key={hotel.hotelId}
                    className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col sm:flex-row card-hover"
                  >
                    <div className="sm:w-72 shrink-0 aspect-[4/3] sm:aspect-auto bg-slate-100">
                      <SmartImage
                        src={hotel.images[0]}
                        alt={hotel.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-slate-500">
                            {hotel.propertyType || 'Hotel'} · {hotel.starRating}-star
                          </p>
                          <h3 className="text-lg font-bold text-slate-900 mt-0.5">{hotel.name}</h3>
                          <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {hotel.location}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 text-sm shrink-0">
                          <Star className="w-4 h-4 fill-[#F5B72F] text-[#F5B72F]" />
                          <span className="font-bold text-slate-900 tabular-nums">
                            {(hotel.guestRating ?? hotel.starRating).toFixed(1)}
                          </span>
                          <span className="text-xs text-slate-400">({hotel.reviewCount ?? 0})</span>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 line-clamp-2 mt-3">{hotel.description}</p>
                      <p className="text-xs text-slate-500 mt-2.5 truncate">
                        {hotel.amenities.slice(0, 5).join(' · ')}
                      </p>
                      <div className="mt-auto pt-4 flex items-center justify-between gap-4">
                        <div>
                          <span className="text-xl font-bold text-slate-900 tabular-nums">
                            {formatCurrency(hotel.startingPrice)}
                          </span>
                          <span className="text-xs text-slate-500 ml-1">/night + taxes</span>
                        </div>
                        <Link
                          to={`/hotels/${hotel.hotelId}?${searchQueryString}`}
                          className="gold-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap"
                        >
                          View Details
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {visibleCount < filteredHotels.length && (
              <div className="mt-10 text-center">
                <button
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="px-6 py-2.5 rounded-full border border-slate-800 text-sm font-semibold text-slate-900 hover:bg-white transition-colors"
                >
                  Load More Hotels ({filteredHotels.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-80 max-w-[90vw] bg-white h-full p-5 overflow-y-auto shadow-xl">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFiltersContent()}
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="gold-btn w-full h-11 rounded-full text-sm font-semibold mt-6"
            >
              Show {filteredHotels.length} Properties
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
