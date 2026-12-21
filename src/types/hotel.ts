export type PropertyType = 'Resort' | 'Hotel' | 'Villa' | 'Heritage' | 'Boutique' | 'Suites';

export interface Hotel {
  hotelId: string;
  ownerId: string;
  name: string;
  description: string;
  address?: string;
  city: string;
  state: string;
  country: string;
  location: string;
  propertyType?: PropertyType;
  starRating: number;
  guestRating?: number;
  reviewCount?: number;
  startingPrice: number;
  badge?: string;
  amenities: string[];
  images: string[];
  contactNumber?: string;
  contactEmail?: string;
  checkInTime: string;
  checkOutTime: string;
  policies?: string[];
  isActive: boolean;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Review {
  reviewId: string;
  customerId: string;
  customerName: string;
  hotelId: string;
  bookingId: string;
  rating: number;
  comment: string;
  createdAt?: unknown;
}

export interface Favourite {
  userId: string;
  hotelId: string;
  createdAt?: unknown;
}

export interface HotelSearchParams {
  destination?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  rooms?: number;
  minPrice?: number;
  maxPrice?: number;
  minStarRating?: number;
  minGuestRating?: number;
  amenities?: string[];
  propertyTypes?: PropertyType[];
  sortBy?: 'recommended' | 'price_asc' | 'price_desc' | 'rating_desc';
}
