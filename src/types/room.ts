export type RoomType =
  | 'Standard Room'
  | 'Deluxe Room'
  | 'Premium Room'
  | 'Suite Room'
  | 'Family Room';

export const ROOM_TYPES: RoomType[] = [
  'Standard Room',
  'Deluxe Room',
  'Premium Room',
  'Suite Room',
  'Family Room',
];

export interface Room {
  roomId: string;
  hotelId: string;
  ownerId: string;
  name: string;
  roomType: RoomType;
  description: string;
  pricePerNight: number;
  maxGuests: number;
  bedType: string;
  sizeSqFt?: number;
  totalInventory: number;
  amenities: string[];
  images: string[];
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RoomAvailability {
  roomId: string;
  hotelId: string;
  date: string;
  bookedCount: number;
  updatedAt?: unknown;
}
