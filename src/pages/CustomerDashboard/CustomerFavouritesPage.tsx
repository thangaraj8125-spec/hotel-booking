import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { CustomerLayout } from './CustomerLayout';
import { useAuth } from '@/src/context/AuthContext';
import { useHotelsCatalog } from '@/src/hooks/useHotelsCatalog';
import { HotelCard } from '@/src/components/hotel/HotelCard';

export const CustomerFavouritesPage: React.FC = () => {
  const { favouriteIds } = useAuth();
  const { hotels, loading } = useHotelsCatalog();

  const savedHotels = hotels.filter((h) => favouriteIds.includes(h.hotelId));

  return (
    <CustomerLayout
      title="Saved Favourites"
      subtitle="Properties you’ve bookmarked for future escapes."
    >
      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">Loading saved properties...</div>
      ) : savedHotels.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Heart className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-900">No favourites saved yet</h2>
          <p className="text-sm text-slate-500 mt-1 mb-5">
            Tap the heart icon on any hotel card to save it here.
          </p>
          <Link to="/hotels" className="gold-btn px-6 py-2.5 rounded-full text-sm font-semibold">
            Explore Hotels
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedHotels.map((hotel) => (
            <HotelCard key={hotel.hotelId} hotel={hotel} />
          ))}
        </div>
      )}
    </CustomerLayout>
  );
};
