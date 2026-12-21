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
import { Room, RoomAvailability } from '@/src/types';
import { getStayDates } from '@/src/utils/dateUtils';
import { generateDocId } from '@/src/utils/validation';

export async function listRoomsByHotel(hotelId: string, includeInactive = false): Promise<Room[]> {
  const path = 'rooms';
  try {
    const q = includeInactive
      ? query(collection(db, path), where('hotelId', '==', hotelId), limit(50))
      : query(
          collection(db, path),
          where('hotelId', '==', hotelId),
          where('isActive', '==', true),
          limit(50)
        );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...d.data(), roomId: d.id }) as Room)
      .sort((a, b) => a.pricePerNight - b.pricePerNight);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listOwnerRooms(ownerId: string, isAdmin = false): Promise<Room[]> {
  const path = 'rooms';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(150))
      : query(collection(db, path), where('ownerId', '==', ownerId), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), roomId: d.id }) as Room);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getRoomById(roomId: string): Promise<Room | null> {
  const path = `rooms/${roomId}`;
  try {
    const snap = await getDoc(doc(db, 'rooms', roomId));
    if (!snap.exists()) return null;
    return { ...snap.data(), roomId: snap.id } as Room;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createRoom(
  ownerId: string,
  payload: Omit<Room, 'roomId' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<Room> {
  const roomId = generateDocId('room');
  const path = `rooms/${roomId}`;
  try {
    const data = {
      ...payload,
      roomId,
      ownerId,
      isActive: payload.isActive ?? true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'rooms', roomId), data);
    return data as Room;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateRoom(
  roomId: string,
  updates: Partial<Omit<Room, 'roomId' | 'hotelId' | 'ownerId' | 'createdAt'>>
): Promise<void> {
  const path = `rooms/${roomId}`;
  try {
    await updateDoc(doc(db, 'rooms', roomId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteRoomSafely(
  roomId: string,
  ownerId: string
): Promise<{ deleted: boolean; reason?: string }> {
  const path = `rooms/${roomId}`;
  try {
    const bookingsSnap = await getDocs(
      query(
        collection(db, 'bookings'),
        where('ownerId', '==', ownerId),
        where('roomId', '==', roomId),
        limit(20)
      )
    );
    const hasActive = bookingsSnap.docs.some((d) => {
      const status = d.data().bookingStatus;
      return status === 'pending' || status === 'confirmed';
    });
    if (hasActive) {
      return {
        deleted: false,
        reason: 'This room has active reservations and cannot be deleted yet.',
      };
    }
    await deleteDoc(doc(db, 'rooms', roomId));
    return { deleted: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getRoomAvailableInventory(
  room: Room,
  checkInDate: string,
  checkOutDate: string
): Promise<number> {
  const dates = getStayDates(checkInDate, checkOutDate);
  if (dates.length === 0) return room.totalInventory;

  try {
    const snapshots = await Promise.all(
      dates.map((date) => getDoc(doc(db, 'roomAvailability', `${room.roomId}_${date}`)))
    );
    let maxBooked = 0;
    for (const snap of snapshots) {
      if (snap.exists()) {
        const booked = Number((snap.data() as RoomAvailability).bookedCount || 0);
        if (booked > maxBooked) maxBooked = booked;
      }
    }
    return Math.max(0, room.totalInventory - maxBooked);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'roomAvailability');
  }
}

export async function listHotelAvailabilityByDate(
  hotelId: string,
  date: string
): Promise<Record<string, number>> {
  const path = 'roomAvailability';
  try {
    const q = query(
      collection(db, path),
      where('hotelId', '==', hotelId),
      where('date', '==', date),
      limit(50)
    );
    const snap = await getDocs(q);
    const map: Record<string, number> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as RoomAvailability;
      map[data.roomId] = data.bookedCount;
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function setRoomDateBookedCount(
  room: Room,
  date: string,
  bookedCount: number
): Promise<void> {
  const safeCount = Math.max(0, Math.min(room.totalInventory, Math.round(bookedCount)));
  const id = `${room.roomId}_${date}`;
  const path = `roomAvailability/${id}`;
  try {
    await setDoc(doc(db, 'roomAvailability', id), {
      roomId: room.roomId,
      hotelId: room.hotelId,
      date,
      bookedCount: safeCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
