import { useCallback, useEffect, useState } from 'react';
import { listPublicHotels } from '@/src/services/hotelService';
import { getPreviewCatalog, isCatalogSeeded } from '@/src/services/seedService';
import { Hotel } from '@/src/types';

export function useHotelsCatalog() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPreview, setIsPreview] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const liveHotels = await listPublicHotels(60);
      if (liveHotels.length > 0) {
        setHotels(liveHotels);
        setIsPreview(false);
      } else {
        const seeded = await isCatalogSeeded();
        if (!seeded) {
          setHotels(getPreviewCatalog().hotels);
          setIsPreview(true);
        } else {
          setHotels([]);
          setIsPreview(false);
        }
      }
    } catch (err) {
      console.error('Error loading hotels catalog:', err);
      setHotels(getPreviewCatalog().hotels);
      setIsPreview(true);
      setError('Showing preview listings while connecting to Firestore.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { hotels, loading, error, isPreview, reload: load };
}
