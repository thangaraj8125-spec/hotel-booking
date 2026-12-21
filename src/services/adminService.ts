import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { UserProfile, UserRole } from '@/src/types';

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  supportPhone: string;
  announcementBanner: string;
  freeCancellationHours: number;
  maintenanceMode: boolean;
  updatedBy?: string;
  updatedAt?: unknown;
}

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  platformName: 'QuickStay',
  supportEmail: 'concierge@quickstay.example',
  supportPhone: '+91 44 4020 8899',
  announcementBanner: '',
  freeCancellationHours: 48,
  maintenanceMode: false,
};

export async function getPlatformSettings(): Promise<PlatformSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'platform'));
    if (!snap.exists()) return DEFAULT_PLATFORM_SETTINGS;
    return { ...DEFAULT_PLATFORM_SETTINGS, ...(snap.data() as PlatformSettings) };
  } catch {
    return DEFAULT_PLATFORM_SETTINGS;
  }
}

export async function savePlatformSettings(
  adminUid: string,
  settings: Omit<PlatformSettings, 'updatedAt' | 'updatedBy'>
): Promise<void> {
  const path = 'settings/platform';
  try {
    await setDoc(doc(db, 'settings', 'platform'), {
      platformName: settings.platformName.trim().slice(0, 60),
      supportEmail: settings.supportEmail.trim().toLowerCase().slice(0, 160),
      supportPhone: settings.supportPhone.trim().slice(0, 30),
      announcementBanner: settings.announcementBanner.trim().slice(0, 240),
      freeCancellationHours: Math.max(0, Math.min(336, Math.round(settings.freeCancellationHours))),
      maintenanceMode: Boolean(settings.maintenanceMode),
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listAllUsersForAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function assignUserRole(targetUid: string, nextRole: UserRole): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role: nextRole,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
