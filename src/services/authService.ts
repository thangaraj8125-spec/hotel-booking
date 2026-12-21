import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { UserProfile } from '@/src/types';
import { ADMIN_EMAIL } from '@/src/utils/images';

const inFlightProfiles = new Map<string, Promise<UserProfile>>();

function sanitizePhotoUrl(raw?: string | null): string {
  const trimmed = (raw || '').trim();
  if (!trimmed || trimmed.length > 600) return '';
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/')
  ) {
    return trimmed;
  }
  return '';
}

function sanitizeFullName(raw?: string | null, email?: string | null): string {
  const fallback = email?.split('@')[0] || 'Guest';
  const cleaned = (raw || fallback).trim().slice(0, 100);
  return cleaned || 'Guest';
}

function buildNewUserProfile(user: User, fullNameOverride?: string) {
  const isBootstrappedAdmin =
    user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  return {
    uid: user.uid,
    fullName: sanitizeFullName(fullNameOverride || user.displayName, user.email),
    email: (user.email || '').trim().toLowerCase().slice(0, 160),
    phone: (user.phoneNumber || '').trim().slice(0, 24),
    photoURL: sanitizePhotoUrl(user.photoURL),
    role: isBootstrappedAdmin ? 'admin' : 'customer',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export function ensureUserProfile(user: User, fullNameOverride?: string): Promise<UserProfile> {
  const existingPromise = inFlightProfiles.get(user.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const promise = (async () => {
    const path = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);

    // Fast path: read existing profile without starting a transaction.
    let existingSnap;
    try {
      existingSnap = await getDoc(ref);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }

    if (existingSnap.exists()) {
      return existingSnap.data() as UserProfile;
    }

    // Atomic create: prevents concurrent calls (e.g. onAuthStateChanged + signInWithPopup)
    // from racing two setDoc writes where the second becomes an invalid update on createdAt.
    let created = false;
    let profileData: UserProfile | null = null;
    try {
      const txResult = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (snap.exists()) {
          return { created: false, data: snap.data() as UserProfile };
        }
        const newProfile = buildNewUserProfile(user, fullNameOverride);
        tx.set(ref, newProfile);
        return { created: true, data: newProfile as unknown as UserProfile };
      });
      created = txResult.created;
      profileData = txResult.data;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }

    if (created) {
      try {
        const createdSnap = await getDoc(ref);
        if (createdSnap.exists()) {
          return createdSnap.data() as UserProfile;
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }
    }

    return profileData!;
  })();

  inFlightProfiles.set(user.uid, promise);
  promise.finally(() => {
    if (inFlightProfiles.get(user.uid) === promise) {
      inFlightProfiles.delete(user.uid);
    }
  });

  return promise;
}

export async function signInWithGoogle(): Promise<UserProfile> {
  const result = await signInWithPopup(auth, googleProvider);
  return ensureUserProfile(result.user);
}

export async function registerWithEmail(
  fullName: string,
  email: string,
  password: string
): Promise<UserProfile> {
  const cleanedName = sanitizeFullName(fullName, email);
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(result.user, { displayName: cleanedName });
  const profile = await ensureUserProfile(result.user, cleanedName);
  // If onAuthStateChanged created the doc before updateProfile finished, sync fullName safely.
  if (profile.fullName !== cleanedName) {
    await updateUserProfile(result.user.uid, {
      fullName: cleanedName,
      phone: profile.phone,
      photoURL: profile.photoURL,
    });
    return { ...profile, fullName: cleanedName };
  }
  return profile;
}

export async function loginWithEmail(email: string, password: string): Promise<UserProfile> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return ensureUserProfile(result.user);
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function updateUserProfile(
  uid: string,
  updates: { fullName: string; phone?: string; photoURL?: string }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    await updateDoc(ref, {
      fullName: sanitizeFullName(updates.fullName),
      phone: (updates.phone || '').trim().slice(0, 24),
      photoURL: sanitizePhotoUrl(updates.photoURL),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function isEmailPasswordDisabledError(error: unknown): boolean {
  const code = (error as { code?: string })?.code || '';
  const message = error instanceof Error ? error.message : String(error);
  return (
    code === 'auth/operation-not-allowed' ||
    code === 'auth/admin-restricted-operation' ||
    message.includes('PASSWORD_LOGIN_DISABLED') ||
    message.includes('OPERATION_NOT_ALLOWED')
  );
}

export function getAuthErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  if (isEmailPasswordDisabledError(error)) {
    return 'Email/password sign-in is disabled in this Firebase project. Please use Continue with Google, or enable Email/Password under Firebase Console → Authentication → Sign-in method.';
  }
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 6 characters.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing login.';
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by your browser. Please allow pop-ups and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return error instanceof Error ? error.message : 'Authentication failed. Please try again.';
  }
}
