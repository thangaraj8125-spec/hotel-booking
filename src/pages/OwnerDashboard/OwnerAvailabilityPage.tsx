import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { CalendarRange } from 'lucide-react';
import { OwnerLayout } from './OwnerLayout';
import { useAuth } from '@/src/context/AuthContext';
import { listOwnerHotels } from '@/src/services/hotelService';
import {
  listHotelAvailabilityByDate,
  listOwnerRooms,
  setRoomDateBookedCount,
} from '@/src/services/roomService';
import { Hotel, Room } from '@/src/types';
import { tomorrowISO } from '@/src/utils/dateUtils';

export const OwnerAvailabilityPage: React.FC = () => {
  const { firebaseUser, isAdmin } = useAuth();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedHotel, setSelectedHotel] = useState('');
  const [selectedDate, setSelectedDate] = useState(tomorrowISO());
  const [bookedMap, setBookedMap] = useState<Record<string, number>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (!firebaseUser) return;
    Promise.all([
      listOwnerHotels(firebaseUser.uid, isAdmin),
      listOwnerRooms(firebaseUser.uid, isAdmin),
    ])
      .then(([h, r]) => {
        setHotels(h);
        setRooms(r);
        if (h[0]) setSelectedHotel(h[0].hotelId);
      })
      .catch(console.error);
  }, [firebaseUser, isAdmin]);

  useEffect(() => {
    if (!selectedHotel || !selectedDate) return;
    listHotelAvailabilityByDate(selectedHotel, selectedDate)
      .then(setBookedMap)
      .catch(console.error);
  }, [selectedHotel, selectedDate]);

  const hotelRooms = rooms.filter((r) => r.hotelId === selectedHotel);

  const adjustBooked = async (room: Room, nextBooked: number) => {
    const safe = Math.max(0, Math.min(room.totalInventory, nextBooked));
    setSavingId(room.roomId);
    try {
      await setRoomDateBookedCount(room, selectedDate, safe);
      setBookedMap((prev) => ({ ...prev, [room.roomId]: safe }));
      toast.success(`Updated ${room.name} availability for ${selectedDate}.`);
    } catch {
      toast.error('Failed to update availability.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <OwnerLayout
      title="Room Availability"
      subtitle="Adjust nightly inventory holds or block rooms for maintenance."
    >
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <select
          value={selectedHotel}
          onChange={(e) => setSelectedHotel(e.target.value)}
          className="h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm"
        >
          {hotels.map((h) => (
            <option key={h.hotelId} value={h.hotelId}>{h.name}</option>
          ))}
        </select>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-sm tabular-nums"
        />
      </div>

      {hotelRooms.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <CalendarRange className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-600">Select a property with rooms to manage availability.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {hotelRooms.map((room) => {
            const booked = bookedMap[room.roomId] ?? 0;
            const available = Math.max(0, room.totalInventory - booked);
            return (
              <div
                key={room.roomId}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="text-base font-bold text-slate-900">{room.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {room.roomType} · Total inventory: {room.totalInventory} · Reserved/Blocked:{' '}
                    {booked}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold tabular-nums ${
                      available === 0
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {available} available
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={savingId === room.roomId || booked === 0}
                      onClick={() => adjustBooked(room, booked - 1)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-50 disabled:opacity-40"
                    >
                      +1 Open
                    </button>
                    <button
                      disabled={savingId === room.roomId || available === 0}
                      onClick={() => adjustBooked(room, booked + 1)}
                      className="px-3 py-1.5 rounded-lg border border-slate-800 text-xs font-medium hover:bg-slate-900 hover:text-white transition-colors disabled:opacity-40"
                    >
                      Block 1
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </OwnerLayout>
  );
};
