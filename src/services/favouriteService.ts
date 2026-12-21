import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export async function listUserFavouriteIds(userId: string): Promise<string[]> {
  const path = 'favourites';
  try {
    const q = query(collection(db, path), where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().hotelId));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleFavouriteHotel(
  userId: string,
  hotelId: string,
  currentlySaved: boolean
): Promise<boolean> {
  const favId = `${userId}_${hotelId}`;
  const path = `favourites/${favId}`;
  try {
    if (currentlySaved) {
      await deleteDoc(doc(db, 'favourites', favId));
      return false;
    }
    await setDoc(doc(db, 'favourites', favId), {
      userId,
      hotelId,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
