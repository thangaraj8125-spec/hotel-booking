import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Booking, BookingStatus, CreateBookingPayload, Hotel, Room } from '@/src/types';
import { calculateNights, getStayDates } from '@/src/utils/dateUtils';
import { calculatePriceBreakdown } from '@/src/utils/pricing';
import { generateDocId } from '@/src/utils/validation';

export async function createAtomicBooking(
  customerId: string,
  payload: CreateBookingPayload
): Promise<Booking> {
  const bookingId = generateDocId('QS');
  const dates = getStayDates(payload.checkInDate, payload.checkOutDate);
  const nights = calculateNights(payload.checkInDate, payload.checkOutDate);

  if (nights <= 0 || dates.length === 0) {
    throw new Error('Check-out date must be after check-in date.');
  }

  try {
    const result = await runTransaction(db, async (tx) => {
      const hotelRef = doc(db, 'hotels', payload.hotelId);
      const roomRef = doc(db, 'rooms', payload.roomId);

      const hotelSnap = await tx.get(hotelRef);
      const roomSnap = await tx.get(roomRef);

      if (!hotelSnap.exists() || !roomSnap.exists()) {
        throw new Error('Selected hotel or room is no longer available.');
      }

      const hotel = hotelSnap.data() as Hotel;
      const room = roomSnap.data() as Room;

      if (!hotel.isActive || !room.isActive) {
        throw new Error('This property or room is currently unavailable for booking.');
      }

      if (payload.numberOfRooms > room.totalInventory) {
        throw new Error(`Only ${room.totalInventory} rooms exist in this category.`);
      }

      const maxAllowedGuests = room.maxGuests * payload.numberOfRooms;
      if (payload.numberOfGuests > maxAllowedGuests) {
        throw new Error(
          `Selected room count supports up to ${maxAllowedGuests} guests. Add another room or reduce guests.`
        );
      }

      // Check per-date availability atomically (skip reserving inventory if payment failed)
      const shouldReserveInventory = payload.paymentOutcome !== 'demo_failed';
      const availabilitySnapshots = await Promise.all(
        dates.map(async (date) => {
          const availRef = doc(db, 'roomAvailability', `${room.roomId}_${date}`);
          const snap = await tx.get(availRef);
          return { date, availRef, snap };
        })
      );

      if (shouldReserveInventory) {
        for (const item of availabilitySnapshots) {
          const currentBooked = item.snap.exists() ? Number(item.snap.data().bookedCount || 0) : 0;
          if (currentBooked + payload.numberOfRooms > room.totalInventory) {
            const remaining = Math.max(0, room.totalInventory - currentBooked);
            throw new Error(
              `Insufficient availability on ${item.date} (${remaining} room${remaining === 1 ? '' : 's'} left).`
            );
          }
        }
      }

      // Authoritative pricing from Firestore room record
      const pricing = calculatePriceBreakdown(room.pricePerNight, payload.numberOfRooms, nights);

      const paymentStatus =
        payload.paymentOutcome === 'demo_success'
          ? 'demo_paid'
          : payload.paymentOutcome === 'demo_failed'
          ? 'failed'
          : 'pending';

      const bookingStatus: BookingStatus =
        payload.paymentOutcome === 'demo_success'
          ? 'confirmed'
          : payload.paymentOutcome === 'demo_failed'
          ? 'cancelled'
          : 'pending';

      const paymentReference =
        payload.paymentOutcome === 'demo_success'
          ? `DEMO_${Date.now().toString(36).toUpperCase()}`
          : payload.paymentOutcome === 'demo_failed'
          ? `DEMO_FAIL_${Date.now().toString(36).toUpperCase()}`
          : '';

      if (shouldReserveInventory) {
        for (const item of availabilitySnapshots) {
          const currentBooked = item.snap.exists() ? Number(item.snap.data().bookedCount || 0) : 0;
          tx.set(item.availRef, {
            roomId: room.roomId,
            hotelId: hotel.hotelId,
            date: item.date,
            bookedCount: currentBooked + payload.numberOfRooms,
            updatedAt: serverTimestamp(),
          });
        }
      }

      const bookingData = {
        bookingId,
        customerId,
        ownerId: room.ownerId,
        hotelId: hotel.hotelId,
        hotelName: hotel.name,
        hotelImage: hotel.images[0] || '',
        hotelLocation: hotel.location,
        roomId: room.roomId,
        roomName: room.name,
        roomType: room.roomType,
        guestName: payload.guestName.trim(),
        guestEmail: payload.guestEmail.trim().toLowerCase(),
        guestPhone: payload.guestPhone.trim(),
        specialRequests: (payload.specialRequests || '').trim(),
        checkInDate: payload.checkInDate,
        checkOutDate: payload.checkOutDate,
        numberOfGuests: payload.numberOfGuests,
        numberOfRooms: payload.numberOfRooms,
        numberOfNights: nights,
        pricePerNight: pricing.pricePerNight,
        subtotal: pricing.subtotal,
        taxes: pricing.taxes,
        totalAmount: pricing.totalAmount,
        paymentStatus,
        paymentReference,
        paymentMode: 'demo' as const,
        bookingStatus,
        ...(payload.paymentOutcome === 'demo_failed'
          ? { cancellationReason: 'Demo payment failed — no inventory was reserved.' }
          : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      tx.set(doc(db, 'bookings', bookingId), bookingData);
      return bookingData as Booking;
    });

    return result;
  } catch (error) {
    if (error instanceof Error && (
      error.message.includes('Insufficient availability') ||
      error.message.includes('Check-out date') ||
      error.message.includes('Selected hotel') ||
      error.message.includes('Only ') ||
      error.message.includes('Selected room count')
    )) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
  }
}

export async function getBookingById(bookingId: string): Promise<Booking | null> {
  const path = `bookings/${bookingId}`;
  try {
    const snap = await getDoc(doc(db, 'bookings', bookingId));
    if (!snap.exists()) return null;
    return { ...snap.data(), bookingId: snap.id } as Booking;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listCustomerBookings(customerId: string): Promise<Booking[]> {
  const path = 'bookings';
  try {
    const q = query(
      collection(db, path),
      where('customerId', '==', customerId),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...d.data(), bookingId: d.id }) as Booking)
      .sort((a, b) => {
        const ta = (a.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
        const tb = (b.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
        return tb - ta;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listOwnerBookings(ownerId: string, isAdmin = false): Promise<Booking[]> {
  const path = 'bookings';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(150))
      : query(collection(db, path), where('ownerId', '==', ownerId), limit(150));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...d.data(), bookingId: d.id }) as Booking)
      .sort((a, b) => {
        const ta = (a.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
        const tb = (b.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
        return tb - ta;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateBookingStatusAtomic(
  bookingId: string,
  nextStatus: BookingStatus,
  cancellationReason?: string
): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await runTransaction(db, async (tx) => {
      const bookingRef = doc(db, 'bookings', bookingId);
      const snap = await tx.get(bookingRef);
      if (!snap.exists()) {
        throw new Error('Booking not found.');
      }
      const booking = snap.data() as Booking;

      const releasesInventory =
        (booking.bookingStatus === 'pending' || booking.bookingStatus === 'confirmed') &&
        (nextStatus === 'cancelled' || nextStatus === 'rejected');

      if (releasesInventory) {
        const dates = getStayDates(booking.checkInDate, booking.checkOutDate);
        const availDocs = await Promise.all(
          dates.map(async (date) => {
            const ref = doc(db, 'roomAvailability', `${booking.roomId}_${date}`);
            const availSnap = await tx.get(ref);
            return { date, ref, availSnap };
          })
        );

        for (const item of availDocs) {
          if (item.availSnap.exists()) {
            const current = Number(item.availSnap.data().bookedCount || 0);
            const nextCount = Math.max(0, current - booking.numberOfRooms);
            tx.update(item.ref, {
              bookedCount: nextCount,
              updatedAt: serverTimestamp(),
            });
          }
        }
      }

      const updateFields: Record<string, unknown> = {
        bookingStatus: nextStatus,
        updatedAt: serverTimestamp(),
      };
      if (cancellationReason !== undefined) {
        updateFields.cancellationReason = cancellationReason.slice(0, 300);
      }

      tx.update(bookingRef, updateFields);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
