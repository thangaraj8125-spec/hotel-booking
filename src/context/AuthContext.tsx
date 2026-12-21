import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/src/services/firebase';
import { ensureUserProfile, logoutUser } from '@/src/services/authService';
import { listUserFavouriteIds, toggleFavouriteHotel } from '@/src/services/favouriteService';
import { UserProfile } from '@/src/types';
import { toast } from 'sonner';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isOwnerOrAdmin: boolean;
  favouriteIds: string[];
  refreshProfile: () => Promise<void>;
  refreshFavourites: () => Promise<void>;
  toggleFavourite: (hotelId: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [favouriteIds, setFavouriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const loadUserData = useCallback(async (user: User) => {
    try {
      const userProfile = await ensureUserProfile(user);
      setProfile(userProfile);
      const favs = await listUserFavouriteIds(user.uid);
      setFavouriteIds(favs);
    } catch (error) {
      console.error('Failed to load user profile:', error);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await loadUserData(user);
      } else {
        setProfile(null);
        setFavouriteIds([]);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [loadUserData]);

  const refreshProfile = useCallback(async () => {
    if (!firebaseUser) return;
    await loadUserData(firebaseUser);
  }, [firebaseUser, loadUserData]);

  const refreshFavourites = useCallback(async () => {
    if (!firebaseUser) return;
    try {
      const favs = await listUserFavouriteIds(firebaseUser.uid);
      setFavouriteIds(favs);
    } catch (error) {
      console.error('Failed to load favourites:', error);
    }
  }, [firebaseUser]);

  const toggleFavourite = useCallback(
    async (hotelId: string) => {
      if (!firebaseUser) {
        toast.info('Please sign in to save hotels to your favourites.');
        return;
      }
      const currentlySaved = favouriteIds.includes(hotelId);
      setFavouriteIds((prev) =>
        currentlySaved ? prev.filter((id) => id !== hotelId) : [...prev, hotelId]
      );
      try {
        await toggleFavouriteHotel(firebaseUser.uid, hotelId, currentlySaved);
        toast.success(currentlySaved ? 'Removed from favourites' : 'Saved to favourites');
      } catch (error) {
        // Revert optimistic update
        setFavouriteIds((prev) =>
          currentlySaved ? [...prev, hotelId] : prev.filter((id) => id !== hotelId)
        );
        const message =
          error instanceof Error && error.message.includes('Missing or insufficient permissions')
            ? 'Seed the catalog into Firestore first to save favourites.'
            : 'Could not update favourites. Please try again.';
        toast.error(message);
      }
    },
    [firebaseUser, favouriteIds]
  );

  const signOut = useCallback(async () => {
    await logoutUser();
    setProfile(null);
    setFavouriteIds([]);
    toast.success('Signed out successfully');
  }, []);

  const isAdmin = profile?.role === 'admin';
  const isOwnerOrAdmin = profile?.role === 'owner' || profile?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        loading,
        isAdmin,
        isOwnerOrAdmin,
        favouriteIds,
        refreshProfile,
        refreshFavourites,
        toggleFavourite,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
