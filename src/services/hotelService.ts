import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Hotel, HotelSearchParams } from '@/src/types';
import { generateDocId } from '@/src/utils/validation';

export async function listPublicHotels(maxItems = 50): Promise<Hotel[]> {
  const path = 'hotels';
  try {
    const q = query(collection(db, path), where('isActive', '==', true), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), hotelId: d.id }) as Hotel);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listOwnerHotels(ownerId: string, isAdmin = false): Promise<Hotel[]> {
  const path = 'hotels';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('ownerId', '==', ownerId), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), hotelId: d.id }) as Hotel);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getHotelById(hotelId: string): Promise<Hotel | null> {
  const path = `hotels/${hotelId}`;
  try {
    const snap = await getDoc(doc(db, 'hotels', hotelId));
    if (!snap.exists()) return null;
    return { ...snap.data(), hotelId: snap.id } as Hotel;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function filterAndSortHotels(hotels: Hotel[], params: HotelSearchParams): Hotel[] {
  let result = [...hotels];

  if (params.destination?.trim()) {
    const needle = params.destination.trim().toLowerCase();
    result = result.filter(
      (h) =>
        h.name.toLowerCase().includes(needle) ||
        h.city.toLowerCase().includes(needle) ||
        h.state.toLowerCase().includes(needle) ||
        h.location.toLowerCase().includes(needle)
    );
  }

  if (typeof params.minPrice === 'number') {
    result = result.filter((h) => h.startingPrice >= params.minPrice!);
  }

  if (typeof params.maxPrice === 'number') {
    result = result.filter((h) => h.startingPrice <= params.maxPrice!);
  }

  if (typeof params.minStarRating === 'number' && params.minStarRating > 0) {
    result = result.filter((h) => h.starRating >= params.minStarRating!);
  }

  if (typeof params.minGuestRating === 'number' && params.minGuestRating > 0) {
    result = result.filter((h) => (h.guestRating ?? 0) >= params.minGuestRating!);
  }

  if (params.propertyTypes && params.propertyTypes.length > 0) {
    result = result.filter(
      (h) => h.propertyType && params.propertyTypes!.includes(h.propertyType)
    );
  }

  if (params.amenities && params.amenities.length > 0) {
    result = result.filter((h) =>
      params.amenities!.every((amenity) => h.amenities.includes(amenity))
    );
  }

  switch (params.sortBy) {
    case 'price_asc':
      result.sort((a, b) => a.startingPrice - b.startingPrice);
      break;
    case 'price_desc':
      result.sort((a, b) => b.startingPrice - a.startingPrice);
      break;
    case 'rating_desc':
      result.sort((a, b) => (b.guestRating ?? b.starRating) - (a.guestRating ?? a.starRating));
      break;
    default:
      result.sort((a, b) => {
        const scoreA = (a.badge === 'Best Seller' ? 2 : a.badge ? 1 : 0) + (a.guestRating ?? 4.5);
        const scoreB = (b.badge === 'Best Seller' ? 2 : b.badge ? 1 : 0) + (b.guestRating ?? 4.5);
        return scoreB - scoreA;
      });
  }

  return result;
}

export async function createHotel(
  ownerId: string,
  payload: Omit<Hotel, 'hotelId' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<Hotel> {
  const hotelId = generateDocId('hotel');
  const path = `hotels/${hotelId}`;
  try {
    const data = {
      ...payload,
      hotelId,
      ownerId,
      guestRating: payload.guestRating ?? 4.6,
      reviewCount: payload.reviewCount ?? 0,
      isActive: payload.isActive ?? true,
      isDemo: payload.isDemo ?? false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'hotels', hotelId), data);
    return data as Hotel;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateHotel(
  hotelId: string,
  updates: Partial<Omit<Hotel, 'hotelId' | 'ownerId' | 'createdAt' | 'guestRating' | 'reviewCount' | 'isDemo'>>
): Promise<void> {
  const path = `hotels/${hotelId}`;
  try {
    await updateDoc(doc(db, 'hotels', hotelId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteHotelSafely(hotelId: string, ownerId: string): Promise<{ deleted: boolean; reason?: string }> {
  const path = `hotels/${hotelId}`;
  try {
    // Check for active bookings before deletion
    const bookingsQuery = query(
      collection(db, 'bookings'),
      where('ownerId', '==', ownerId),
      where('hotelId', '==', hotelId),
      limit(20)
    );
    const bookingSnap = await getDocs(bookingsQuery);
    const activeBooking = bookingSnap.docs.find((d) => {
      const status = d.data().bookingStatus;
      return status === 'pending' || status === 'confirmed';
    });

    if (activeBooking) {
      return {
        deleted: false,
        reason: 'This property has active pending or confirmed reservations. Resolve them before deleting.',
      };
    }

    // Delete associated rooms first
    const roomsSnap = await getDocs(
      query(collection(db, 'rooms'), where('hotelId', '==', hotelId), where('ownerId', '==', ownerId), limit(50))
    );
    await Promise.all(roomsSnap.docs.map((r) => deleteDoc(doc(db, 'rooms', r.id))));

    await deleteDoc(doc(db, 'hotels', hotelId));
    return { deleted: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
