import React, { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { BedDouble, Edit2, Plus, Trash2, X } from 'lucide-react';
import { OwnerLayout } from './OwnerLayout';
import { useAuth } from '@/src/context/AuthContext';
import { listOwnerHotels } from '@/src/services/hotelService';
import {
  createRoom,
  deleteRoomSafely,
  listOwnerRooms,
  updateRoom,
} from '@/src/services/roomService';
import { Hotel, ROOM_TYPES, Room, RoomType } from '@/src/types';
import { roomSchema } from '@/src/utils/validation';
import { IMAGE_PRESETS, ROOM_AMENITIES } from '@/src/utils/images';
import { formatCurrency } from '@/src/utils/pricing';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';

type RoomFormValues = {
  hotelId: string;
  name: string;
  roomType: RoomType;
  description: string;
  pricePerNight: number;
  maxGuests: number;
  bedType: string;
  sizeSqFt?: number;
  totalInventory: number;
  imageUrl: string;
};

export const OwnerRoomsPage: React.FC = () => {
  const { firebaseUser, isAdmin } = useAuth();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [filterHotel, setFilterHotel] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RoomFormValues>({
    resolver: zodResolver(roomSchema) as never,
    defaultValues: {
      roomType: 'Deluxe Room',
      pricePerNight: 6500,
      maxGuests: 2,
      bedType: '1 King Bed',
      sizeSqFt: 420,
      totalInventory: 5,
      imageUrl: IMAGE_PRESETS[4].url,
    },
  });

  const load = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const [h, r] = await Promise.all([
        listOwnerHotels(firebaseUser.uid, isAdmin),
        listOwnerRooms(firebaseUser.uid, isAdmin),
      ]);
      setHotels(h);
      setRooms(r);
    } catch {
      toast.error('Failed to load rooms.');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreateModal = () => {
    setEditingRoom(null);
    reset({
      hotelId: hotels[0]?.hotelId || '',
      name: '',
      roomType: 'Deluxe Room',
      description: '',
      pricePerNight: 6500,
      maxGuests: 2,
      bedType: '1 King Bed',
      sizeSqFt: 420,
      totalInventory: 5,
      imageUrl: IMAGE_PRESETS[4].url,
    });
    setModalOpen(true);
  };

  const openEditModal = (room: Room) => {
    setEditingRoom(room);
    reset({
      hotelId: room.hotelId,
      name: room.name,
      roomType: room.roomType,
      description: room.description,
      pricePerNight: room.pricePerNight,
      maxGuests: room.maxGuests,
      bedType: room.bedType,
      sizeSqFt: room.sizeSqFt || 400,
      totalInventory: room.totalInventory,
      imageUrl: room.images[0] || IMAGE_PRESETS[4].url,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: RoomFormValues) => {
    if (!firebaseUser) return;
    try {
      if (editingRoom) {
        await updateRoom(editingRoom.roomId, {
          name: values.name,
          roomType: values.roomType,
          description: values.description,
          pricePerNight: Number(values.pricePerNight),
          maxGuests: Number(values.maxGuests),
          bedType: values.bedType,
          sizeSqFt: Number(values.sizeSqFt || 400),
          totalInventory: Number(values.totalInventory),
          images: [values.imageUrl],
        });
        toast.success('Room updated.');
      } else {
        const parentHotel = hotels.find((h) => h.hotelId === values.hotelId);
        const derivedOwnerId = parentHotel?.ownerId || firebaseUser.uid;
        await createRoom(derivedOwnerId, {
          hotelId: values.hotelId,
          name: values.name,
          roomType: values.roomType,
          description: values.description,
          pricePerNight: Number(values.pricePerNight),
          maxGuests: Number(values.maxGuests),
          bedType: values.bedType,
          sizeSqFt: Number(values.sizeSqFt || 400),
          totalInventory: Number(values.totalInventory),
          amenities: ROOM_AMENITIES.slice(0, 6),
          images: [values.imageUrl],
          isActive: true,
        });
        toast.success('Room category added!');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      console.error(err);
      toast.error('Could not save room. Verify property ownership and fields.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteRoomSafely(deleteTarget.roomId, deleteTarget.ownerId);
      if (!res.deleted) {
        toast.error(res.reason || 'Room cannot be deleted.');
      } else {
        toast.success('Room deleted.');
        await load();
      }
    } catch {
      toast.error('Failed to delete room.');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const hotelNameMap = Object.fromEntries(hotels.map((h) => [h.hotelId, h.name]));
  const visibleRooms = filterHotel ? rooms.filter((r) => r.hotelId === filterHotel) : rooms;

  return (
    <OwnerLayout
      title="Manage Rooms"
      subtitle="Configure room categories, nightly rates, and total inventory."
      headerAction={
        <button
          onClick={openCreateModal}
          disabled={hotels.length === 0}
          className="gold-btn px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Room
        </button>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <select
          value={filterHotel}
          onChange={(e) => setFilterHotel(e.target.value)}
          className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm focus:border-amber-400 focus:outline-none"
        >
          <option value="">All Properties ({rooms.length} room types)</option>
          {hotels.map((h) => (
            <option key={h.hotelId} value={h.hotelId}>{h.name}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-semibold">Room</th>
                <th className="px-4 py-3 font-semibold">Property</th>
                <th className="px-4 py-3 font-semibold">Price / Night</th>
                <th className="px-4 py-3 font-semibold">Capacity</th>
                <th className="px-4 py-3 font-semibold">Inventory</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">Loading rooms...</td>
                </tr>
              ) : visibleRooms.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center">
                    <BedDouble className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-900">No rooms added yet</p>
                  </td>
                </tr>
              ) : (
                visibleRooms.map((r) => (
                  <tr key={r.roomId} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{r.name}</p>
                      <p className="text-xs text-slate-500">{r.roomType}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {hotelNameMap[r.hotelId] || r.hotelId}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-900 tabular-nums">
                      {formatCurrency(r.pricePerNight)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                      {r.maxGuests} guests · {r.bedType}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-800 tabular-nums">
                      {r.totalInventory} units
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-2">
                      <button
                        onClick={() => openEditModal(r)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                        aria-label="Edit room"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(r)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                        aria-label="Delete room"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 py-6 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 p-6 shadow-xl my-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editingRoom ? 'Edit Room Category' : 'Add Room Category'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
              {!editingRoom && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Property</label>
                  <select
                    {...register('hotelId')}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {hotels.map((h) => (
                      <option key={h.hotelId} value={h.hotelId}>{h.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Room Name</label>
                  <input
                    {...register('name')}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                  {errors.name && <p className="text-xs text-rose-600 mt-0.5">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Room Type</label>
                  <select
                    {...register('roomType')}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {ROOM_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  {...register('description')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    {...register('pricePerNight')}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Max Guests</label>
                  <input
                    type="number"
                    {...register('maxGuests')}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Inventory</label>
                  <input
                    type="number"
                    {...register('totalInventory')}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bed Type</label>
                  <input
                    {...register('bedType')}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL</label>
                  <input
                    {...register('imageUrl')}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="gold-btn px-5 py-2 rounded-full text-xs font-semibold"
                >
                  {isSubmitting ? 'Saving...' : editingRoom ? 'Save Room' : 'Add Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete room category?"
        description={`Deleting ${deleteTarget?.name} is blocked automatically if active reservations exist.`}
        confirmLabel="Delete Room"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </OwnerLayout>
  );
};
