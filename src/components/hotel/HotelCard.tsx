import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, MapPin, Star } from 'lucide-react';
import { Hotel } from '@/src/types';
import { SmartImage } from '@/src/components/common/SmartImage';
import { formatCurrency } from '@/src/utils/pricing';
import { useAuth } from '@/src/context/AuthContext';

interface HotelCardProps {
  hotel: Hotel;
  searchQuery?: string;
}

export const HotelCard: React.FC<HotelCardProps> = ({ hotel, searchQuery = '' }) => {
  const { favouriteIds, toggleFavourite } = useAuth();
  const isSaved = favouriteIds.includes(hotel.hotelId);

  const badgeClass =
    hotel.badge === 'New'
      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white'
      : 'bg-[#F5B72F] text-slate-900';

  const detailsUrl = searchQuery
    ? `/hotels/${hotel.hotelId}?${searchQuery}`
    : `/hotels/${hotel.hotelId}`;

  return (
    <article className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col card-hover">
      <div className="relative p-2.5 pb-0">
        <Link to={detailsUrl} className="block relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100">
          <SmartImage
            src={hotel.images[0]}
            alt={hotel.name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
          />
        </Link>

        {hotel.badge && (
          <span
            className={`absolute top-5 left-5 px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${badgeClass}`}
          >
            {hotel.badge}
          </span>
        )}

        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavourite(hotel.hotelId);
          }}
          aria-label={isSaved ? 'Remove from favourites' : 'Save to favourites'}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs shadow-sm flex items-center justify-center text-slate-700 hover:scale-105 transition-transform"
        >
          <Heart
            className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : 'text-slate-700'}`}
          />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <Link to={detailsUrl} className="block">
          <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-1 hover:text-amber-700 transition-colors">
            {hotel.name}
          </h3>
        </Link>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs">
          <Star className="w-3.5 h-3.5 fill-[#F5B72F] text-[#F5B72F] shrink-0" />
          <span className="font-semibold text-amber-600 tabular-nums">
            {(hotel.guestRating ?? hotel.starRating).toFixed(1)}
          </span>
          <span className="text-slate-500 tabular-nums">
            ({hotel.reviewCount ?? 0} reviews)
          </span>
        </div>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{hotel.location}</span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div className="leading-none">
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              {formatCurrency(hotel.startingPrice)}
            </span>
            <span className="text-xs text-slate-500 ml-0.5">/night</span>
          </div>

          <Link
            to={detailsUrl}
            className="gold-btn inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
