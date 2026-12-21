import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Building2, Edit2, Plus, Trash2, MapPin, Star } from 'lucide-react';
import { OwnerLayout } from './OwnerLayout';
import { useAuth } from '@/src/context/AuthContext';
import { deleteHotelSafely, listOwnerHotels } from '@/src/services/hotelService';
import { Hotel } from '@/src/types';
import { formatCurrency } from '@/src/utils/pricing';
import { SmartImage } from '@/src/components/common/SmartImage';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';

export const OwnerPropertiesPage: React.FC = () => {
  const { firebaseUser, isAdmin } = useAuth();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Hotel | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const data = await listOwnerHotels(firebaseUser.uid, isAdmin);
      setHotels(data);
    } catch {
      toast.error('Failed to load properties.');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!deleteTarget || !firebaseUser) return;
    setDeleting(true);
    try {
      const res = await deleteHotelSafely(deleteTarget.hotelId, deleteTarget.ownerId);
      if (!res.deleted) {
        toast.error(res.reason || 'Property cannot be deleted right now.');
      } else {
        toast.success('Property and its rooms deleted safely.');
        await load();
      }
    } catch {
      toast.error('Could not delete property.');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <OwnerLayout
      title="My Properties"
      subtitle="Edit listings, view rates, and safely manage active hotels."
      headerAction={
        <Link
          to="/owner/properties/add"
          className="gold-btn px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          Add New Hotel
        </Link>
      }
    >
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Loading properties...
        </div>
      ) : hotels.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-900">No properties yet</h2>
          <p className="text-sm text-slate-500 mt-1 mb-5">
            Create your first hotel listing or seed the demo catalog from the Overview page.
          </p>
          <Link to="/owner/properties/add" className="gold-btn px-6 py-2.5 rounded-full text-sm font-semibold">
            Add First Hotel
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hotels.map((h) => (
            <div
              key={h.hotelId}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 relative">
                <SmartImage
                  src={h.images[0]}
                  alt={h.name}
                  className="w-full h-full object-cover"
                />
                <span
                  className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                    h.isActive
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {h.isActive ? 'Active' : 'Hidden'}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="text-base font-bold text-slate-900 truncate">{h.name}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {h.location}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                    <Star className="w-3.5 h-3.5 fill-[#F5B72F] text-[#F5B72F]" />
                    {(h.guestRating ?? h.starRating).toFixed(1)}
                  </span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    From {formatCurrency(h.startingPrice)}/night
                  </span>
                </div>
                <div className="mt-auto pt-4 flex items-center gap-2 border-t border-slate-100">
                  <Link
                    to={`/owner/properties/${h.hotelId}/edit`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <button
                    onClick={() => setDeleteTarget(h)}
                    className="px-3 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
                    aria-label={`Delete ${h.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete property?"
        description={`Deleting ${deleteTarget?.name} will remove all its rooms. Deletion is blocked automatically if active reservations exist.`}
        confirmLabel="Delete Property"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </OwnerLayout>
  );
};
