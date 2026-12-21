import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Review } from '@/src/types';
import { generateDocId } from '@/src/utils/validation';

export async function listHotelReviews(hotelId: string): Promise<Review[]> {
  const path = 'reviews';
  try {
    const q = query(collection(db, path), where('hotelId', '==', hotelId), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...d.data(), reviewId: d.id }) as Review)
      .sort((a, b) => {
        const ta = (a.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
        const tb = (b.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
        return tb - ta;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitHotelReview(payload: {
  customerId: string;
  customerName: string;
  hotelId: string;
  bookingId: string;
  rating: number;
  comment: string;
}): Promise<Review> {
  const reviewId = generateDocId('rev');
  const path = `reviews/${reviewId}`;
  try {
    const data = {
      reviewId,
      customerId: payload.customerId,
      customerName: payload.customerName.slice(0, 100),
      hotelId: payload.hotelId,
      bookingId: payload.bookingId,
      rating: Math.max(1, Math.min(5, Math.round(payload.rating))),
      comment: payload.comment.trim().slice(0, 800),
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'reviews', reviewId), data);
    return data as Review;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
