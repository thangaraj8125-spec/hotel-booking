import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Hotel, PropertyType, Room, RoomType } from '@/src/types';
import { IMAGES } from '@/src/utils/images';

interface SeedRoomTemplate {
  suffix: string;
  name: string;
  roomType: RoomType;
  description: string;
  pricePerNight: number;
  maxGuests: number;
  bedType: string;
  sizeSqFt: number;
  totalInventory: number;
  amenities: string[];
  images: string[];
}

interface SeedHotelTemplate {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  country: string;
  location: string;
  propertyType: PropertyType;
  starRating: number;
  guestRating: number;
  reviewCount: number;
  badge?: string;
  amenities: string[];
  images: string[];
  contactNumber: string;
  contactEmail: string;
  checkInTime: string;
  checkOutTime: string;
  policies: string[];
  rooms: SeedRoomTemplate[];
}

export const DEMO_HOTELS_TEMPLATE: SeedHotelTemplate[] = [
  {
    id: 'hotel_ooty_grand_palace',
    name: 'Grand Palace Resort',
    description:
      'Set amidst misty eucalyptus groves overlooking the Nilgiri valley, Grand Palace Resort blends heritage colonial architecture with serene twilight pools, wood-fired dining, and panoramic mountain verandas.',
    address: '14 Doddabetta Ridge Road',
    city: 'Ooty',
    state: 'Tamil Nadu',
    country: 'India',
    location: 'Ooty, Tamil Nadu',
    propertyType: 'Resort',
    starRating: 5,
    guestRating: 4.9,
    reviewCount: 482,
    badge: 'Best Seller',
    amenities: ['Free Wi-Fi', 'Infinity Pool', 'Spa & Wellness', 'Breakfast Included', 'Fireplace', 'Restaurant', 'Parking', 'Mountain View'],
    images: [IMAGES.overwaterVilla, IMAGES.mountainRetreat, IMAGES.luxurySuite],
    contactNumber: '+91 423 244 8810',
    contactEmail: 'reservations@grandpalaceooty.example',
    checkInTime: '14:00',
    checkOutTime: '11:00',
    policies: ['Valid government ID required at check-in', 'Free cancellation up to 48 hours before arrival', 'Pets not permitted in heritage wings'],
    rooms: [
      {
        suffix: 'deluxe',
        name: 'Nilgiri Deluxe Room',
        roomType: 'Deluxe Room',
        description: 'Warm timber interiors with floor-to-ceiling valley views, plush queen bedding, and private tea terrace.',
        pricePerNight: 6800,
        maxGuests: 2,
        bedType: '1 King Bed',
        sizeSqFt: 420,
        totalInventory: 6,
        amenities: ['King Bed', 'Free Wi-Fi', 'Private Balcony', 'Mountain View', 'Coffee Maker', 'Breakfast Included'],
        images: [IMAGES.luxurySuite, IMAGES.mountainRetreat],
      },
      {
        suffix: 'suite',
        name: 'Twilight Pool Suite',
        roomType: 'Suite Room',
        description: 'Expansive fireplace suite opening onto a heated reflection deck with butler tea service.',
        pricePerNight: 11500,
        maxGuests: 3,
        bedType: '1 King Bed + Daybed',
        sizeSqFt: 680,
        totalInventory: 4,
        amenities: ['King Bed', 'Bathtub', 'Pool View', 'Private Balcony', 'Mini Bar', 'Breakfast Included'],
        images: [IMAGES.overwaterVilla, IMAGES.luxurySuite],
      },
      {
        suffix: 'family',
        name: 'Estate Family Villa',
        roomType: 'Family Room',
        description: 'Two interconnecting bedrooms designed for families seeking misty hillside privacy and garden seating.',
        pricePerNight: 14900,
        maxGuests: 5,
        bedType: '2 Queen Beds',
        sizeSqFt: 920,
        totalInventory: 3,
        amenities: ['Free Wi-Fi', 'Private Balcony', 'Mountain View', 'Smart TV', 'Coffee Maker', 'Breakfast Included'],
        images: [IMAGES.mountainRetreat, IMAGES.luxurySuite],
      },
    ],
  },
  {
    id: 'hotel_kodaikanal_mountain',
    name: 'Mountain View Retreat',
    description:
      'Perched above rolling shola forests in Kodaikanal, Mountain View Retreat offers warm stone cottages, terraced hydrangea gardens, slow sunrise breakfasts, and guided pine-ridge walks.',
    address: '88 Coaker’s Walk Ridge',
    city: 'Kodaikanal',
    state: 'Tamil Nadu',
    country: 'India',
    location: 'Kodaikanal, Tamil Nadu',
    propertyType: 'Boutique',
    starRating: 5,
    guestRating: 4.8,
    reviewCount: 318,
    badge: 'Best Seller',
    amenities: ['Free Wi-Fi', 'Breakfast Included', 'Fireplace', 'Restaurant', 'Parking', 'Mountain View', '24/7 Concierge'],
    images: [IMAGES.mountainRetreat, IMAGES.luxurySuite, IMAGES.overwaterVilla],
    contactNumber: '+91 4542 241 920',
    contactEmail: 'stay@mountainviewkodai.example',
    checkInTime: '13:00',
    checkOutTime: '11:00',
    policies: ['Quiet hours from 22:00 to 07:00', 'Free cancellation up to 48 hours before arrival', 'Bonfire arranged on request'],
    rooms: [
      {
        suffix: 'standard',
        name: 'Pine Garden Room',
        roomType: 'Standard Room',
        description: 'Cozy stone-walled hideaway overlooking misty pine canopies with warm brass reading lamps.',
        pricePerNight: 4900,
        maxGuests: 2,
        bedType: '1 Queen Bed',
        sizeSqFt: 340,
        totalInventory: 7,
        amenities: ['Free Wi-Fi', 'Coffee Maker', 'Rain Shower', 'Mountain View'],
        images: [IMAGES.luxurySuite],
      },
      {
        suffix: 'premium',
        name: 'Cloud Veranda Cottage',
        roomType: 'Premium Room',
        description: 'Detached stone cottage featuring a glass sunroom facing the valley clouds at sunrise.',
        pricePerNight: 8400,
        maxGuests: 3,
        bedType: '1 King Bed',
        sizeSqFt: 540,
        totalInventory: 5,
        amenities: ['King Bed', 'Private Balcony', 'Mountain View', 'Breakfast Included', 'Mini Bar'],
        images: [IMAGES.mountainRetreat, IMAGES.luxurySuite],
      },
      {
        suffix: 'family',
        name: 'Shola Crest Family Suite',
        roomType: 'Family Room',
        description: 'Dual-bay hillside suite with private hearth lounge and panoramic dining nook.',
        pricePerNight: 12200,
        maxGuests: 4,
        bedType: '2 King Beds',
        sizeSqFt: 810,
        totalInventory: 3,
        amenities: ['King Bed', 'Private Balcony', 'Smart TV', 'Bathtub', 'Breakfast Included'],
        images: [IMAGES.overwaterVilla, IMAGES.mountainRetreat],
      },
    ],
  },
  {
    id: 'hotel_chennai_heritage',
    name: 'Royal Heritage Hotel',
    description:
      'An architectural sanctuary in the heart of Chennai with sandstone colonnades, lantern-lit courtyard pools, heirloom South Indian fine dining, and quiet executive suites minutes from the coast.',
    address: '210 Cathedral Grove Road',
    city: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    location: 'Chennai, Tamil Nadu',
    propertyType: 'Heritage',
    starRating: 5,
    guestRating: 4.9,
    reviewCount: 641,
    badge: 'New',
    amenities: ['Free Wi-Fi', 'Infinity Pool', 'Spa & Wellness', 'Airport Shuttle', 'Restaurant', 'Fitness Center', '24/7 Concierge', 'Air Conditioning'],
    images: [IMAGES.heritagePalace, IMAGES.luxurySuite, IMAGES.heroPool],
    contactNumber: '+91 44 2811 4500',
    contactEmail: 'concierge@royalheritagechennai.example',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    policies: ['Airport chauffeur available on prior booking', 'Complimentary late check-out subject to availability', 'All rooms are strictly non-smoking'],
    rooms: [
      {
        suffix: 'deluxe',
        name: 'Courtyard Deluxe Room',
        roomType: 'Deluxe Room',
        description: 'Calm travertine room framing the palm courtyard and lotus reflecting pool.',
        pricePerNight: 7500,
        maxGuests: 2,
        bedType: '1 King Bed',
        sizeSqFt: 450,
        totalInventory: 8,
        amenities: ['King Bed', 'Air Conditioning', 'Free Wi-Fi', 'Work Desk', 'Rain Shower', 'Safe Box'],
        images: [IMAGES.luxurySuite, IMAGES.heritagePalace],
      },
      {
        suffix: 'premium',
        name: 'Colonnade Club Room',
        roomType: 'Premium Room',
        description: 'Elevated floor club room including evening high-tea in the sandstone library lounge.',
        pricePerNight: 9800,
        maxGuests: 2,
        bedType: '1 King Bed',
        sizeSqFt: 520,
        totalInventory: 5,
        amenities: ['King Bed', 'Air Conditioning', 'Breakfast Included', 'Mini Bar', 'Bathtub'],
        images: [IMAGES.heritagePalace, IMAGES.luxurySuite],
      },
      {
        suffix: 'suite',
        name: 'Maharaja Courtyard Suite',
        roomType: 'Suite Room',
        description: 'Grand parlor and bedroom suite with hand-carved arches and dedicated concierge.',
        pricePerNight: 16500,
        maxGuests: 3,
        bedType: '1 Super King Bed',
        sizeSqFt: 980,
        totalInventory: 2,
        amenities: ['King Bed', 'Bathtub', 'Private Balcony', 'Mini Bar', 'Breakfast Included', 'Air Conditioning'],
        images: [IMAGES.heritagePalace, IMAGES.overwaterVilla],
      },
    ],
  },
  {
    id: 'hotel_goa_ocean_breeze',
    name: 'Ocean Breeze Resort',
    description:
      'Sun-drenched beachfront living along South Goa’s quietest stretch of sand. Wake to turquoise waves, linen-draped poolside cabanas, coastal seafood grills, and unhurried golden sunsets.',
    address: '42 Utorda Beach Lane',
    city: 'Goa',
    state: 'Goa',
    country: 'India',
    location: 'South Goa, Goa',
    propertyType: 'Resort',
    starRating: 5,
    guestRating: 4.9,
    reviewCount: 724,
    badge: 'Best Seller',
    amenities: ['Free Wi-Fi', 'Infinity Pool', 'Ocean View', 'Spa & Wellness', 'Airport Shuttle', 'Restaurant', 'Breakfast Included', 'Air Conditioning'],
    images: [IMAGES.beachOcean, IMAGES.heroPool, IMAGES.luxurySuite],
    contactNumber: '+91 832 288 7100',
    contactEmail: 'hello@oceanbreezegoa.example',
    checkInTime: '15:00',
    checkOutTime: '11:00',
    policies: ['Beach towels and cabanas included for guests', 'Free cancellation up to 72 hours prior in peak season', 'Early check-in subject to availability'],
    rooms: [
      {
        suffix: 'deluxe',
        name: 'Palm Lagoon Room',
        roomType: 'Deluxe Room',
        description: 'Breezy coastal room steps from the main pool with teak loungers and tropical garden views.',
        pricePerNight: 8900,
        maxGuests: 2,
        bedType: '1 King Bed',
        sizeSqFt: 480,
        totalInventory: 8,
        amenities: ['King Bed', 'Air Conditioning', 'Pool View', 'Private Balcony', 'Free Wi-Fi'],
        images: [IMAGES.luxurySuite, IMAGES.beachOcean],
      },
      {
        suffix: 'premium',
        name: 'Oceanfront Cabana Suite',
        roomType: 'Suite Room',
        description: 'Direct beach-facing suite with shaded daybed deck and open-air rain shower.',
        pricePerNight: 14200,
        maxGuests: 3,
        bedType: '1 King Bed',
        sizeSqFt: 710,
        totalInventory: 4,
        amenities: ['King Bed', 'Ocean View', 'Private Balcony', 'Bathtub', 'Mini Bar', 'Breakfast Included'],
        images: [IMAGES.beachOcean, IMAGES.heroPool],
      },
      {
        suffix: 'villa',
        name: 'Private Infinity Pool Villa',
        roomType: 'Family Room',
        description: 'Secluded two-bedroom timber villa framing the Arabian Sea with private plunge pool.',
        pricePerNight: 21500,
        maxGuests: 5,
        bedType: '2 King Beds',
        sizeSqFt: 1350,
        totalInventory: 2,
        amenities: ['King Bed', 'Pool View', 'Air Conditioning', 'Bathtub', 'Breakfast Included', 'Mini Bar'],
        images: [IMAGES.heroPool, IMAGES.beachOcean],
      },
    ],
  },
  {
    id: 'hotel_coimbatore_green_valley',
    name: 'Green Valley Stay',
    description:
      'Tucked against the Western Ghats foothills outside Coimbatore, Green Valley Stay pairs modern minimalist timber suites with lush spice gardens, organic farm dining, and calm business amenities.',
    address: '7 Siruvani Foothill Avenue',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    country: 'India',
    location: 'Coimbatore, Tamil Nadu',
    propertyType: 'Hotel',
    starRating: 4,
    guestRating: 4.7,
    reviewCount: 214,
    amenities: ['Free Wi-Fi', 'Parking', 'Restaurant', 'Fitness Center', 'Air Conditioning', 'Room Service', 'Breakfast Included'],
    images: [IMAGES.luxurySuite, IMAGES.mountainRetreat, IMAGES.heritagePalace],
    contactNumber: '+91 422 261 3340',
    contactEmail: 'desk@greenvalleycbe.example',
    checkInTime: '14:00',
    checkOutTime: '11:00',
    policies: ['Free on-site EV charging parking', 'Express breakfast from 06:30 for business guests'],
    rooms: [
      {
        suffix: 'standard',
        name: 'Garden Standard Room',
        roomType: 'Standard Room',
        description: 'Light-filled room with ergonomic desk, crisp linens, and courtyard greenery.',
        pricePerNight: 3600,
        maxGuests: 2,
        bedType: '1 Queen Bed',
        sizeSqFt: 310,
        totalInventory: 10,
        amenities: ['Free Wi-Fi', 'Air Conditioning', 'Work Desk', 'Smart TV', 'Coffee Maker'],
        images: [IMAGES.luxurySuite],
      },
      {
        suffix: 'deluxe',
        name: 'Foothills Deluxe Room',
        roomType: 'Deluxe Room',
        description: 'Upgraded balcony room looking out over coconut groves and the Siruvani hills.',
        pricePerNight: 5200,
        maxGuests: 3,
        bedType: '1 King Bed',
        sizeSqFt: 410,
        totalInventory: 6,
        amenities: ['King Bed', 'Private Balcony', 'Air Conditioning', 'Breakfast Included', 'Mountain View'],
        images: [IMAGES.mountainRetreat, IMAGES.luxurySuite],
      },
      {
        suffix: 'family',
        name: 'Valley Family Suite',
        roomType: 'Family Room',
        description: 'Spacious corner suite tailored for weekend hill escapes and extended family trips.',
        pricePerNight: 7900,
        maxGuests: 4,
        bedType: '2 Queen Beds',
        sizeSqFt: 650,
        totalInventory: 4,
        amenities: ['Free Wi-Fi', 'Air Conditioning', 'Bathtub', 'Breakfast Included', 'Safe Box'],
        images: [IMAGES.luxurySuite, IMAGES.mountainRetreat],
      },
    ],
  },
  {
    id: 'hotel_bengaluru_city_comfort',
    name: 'City Comfort Suites',
    description:
      'A refined urban retreat in Indiranagar crafted for discerning business and weekend travelers. Enjoy rooftop infinity lounging, sunlit oak-panelled suites, artisanal coffee, and seamless transit access.',
    address: '100 Feet Road, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    location: 'Bengaluru, Karnataka',
    propertyType: 'Suites',
    starRating: 4,
    guestRating: 4.8,
    reviewCount: 512,
    badge: 'New',
    amenities: ['Free Wi-Fi', 'Infinity Pool', 'Fitness Center', 'Restaurant', 'Airport Shuttle', 'Air Conditioning', '24/7 Concierge'],
    images: [IMAGES.heroPool, IMAGES.luxurySuite, IMAGES.heritagePalace],
    contactNumber: '+91 80 4120 9980',
    contactEmail: 'reservations@citycomfortblr.example',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    policies: ['High-speed fiber Wi-Fi throughout', 'Flexible corporate check-in hours'],
    rooms: [
      {
        suffix: 'standard',
        name: 'Urban Studio Room',
        roomType: 'Standard Room',
        description: 'Thoughtfully designed boutique studio with oak finishings and acoustic calm.',
        pricePerNight: 4800,
        maxGuests: 2,
        bedType: '1 Queen Bed',
        sizeSqFt: 350,
        totalInventory: 12,
        amenities: ['Free Wi-Fi', 'Air Conditioning', 'Work Desk', 'Smart TV', 'Rain Shower'],
        images: [IMAGES.luxurySuite],
      },
      {
        suffix: 'premium',
        name: 'Executive Terrace Suite',
        roomType: 'Premium Room',
        description: 'Bright corner suite featuring private kitchenette, lounge sofa, and espresso bar.',
        pricePerNight: 7400,
        maxGuests: 2,
        bedType: '1 King Bed',
        sizeSqFt: 560,
        totalInventory: 6,
        amenities: ['King Bed', 'Private Balcony', 'Air Conditioning', 'Work Desk', 'Coffee Maker', 'Breakfast Included'],
        images: [IMAGES.heroPool, IMAGES.luxurySuite],
      },
      {
        suffix: 'suite',
        name: 'Skyline Penthouse Suite',
        roomType: 'Suite Room',
        description: 'Top-floor residence overlooking Bengaluru’s leafy canopy with deep soaking tub.',
        pricePerNight: 12800,
        maxGuests: 4,
        bedType: '1 King Bed + Sofa Bed',
        sizeSqFt: 880,
        totalInventory: 2,
        amenities: ['King Bed', 'Bathtub', 'Pool View', 'Mini Bar', 'Breakfast Included', 'Air Conditioning'],
        images: [IMAGES.overwaterVilla, IMAGES.luxurySuite],
      },
    ],
  },
  {
    id: 'hotel_yercaud_lakeview',
    name: 'Lakeview Luxury Resort',
    description:
      'Framing the emerald waters of Yercaud Lake, this serene hillside sanctuary pairs coffee-estate trails with glass-fronted villas, evening pool reflections, and curated plantation breakfasts.',
    address: '55 Emerald Lake Loop',
    city: 'Yercaud',
    state: 'Tamil Nadu',
    country: 'India',
    location: 'Yercaud, Tamil Nadu',
    propertyType: 'Villa',
    starRating: 4,
    guestRating: 4.8,
    reviewCount: 196,
    amenities: ['Free Wi-Fi', 'Infinity Pool', 'Breakfast Included', 'Restaurant', 'Parking', 'Mountain View', 'Pet Friendly'],
    images: [IMAGES.overwaterVilla, IMAGES.heroPool, IMAGES.mountainRetreat],
    contactNumber: '+91 4281 222 650',
    contactEmail: 'stay@lakeviewyercaud.example',
    checkInTime: '13:00',
    checkOutTime: '11:00',
    policies: ['Pet-friendly ground villas available on notice', 'Complimentary plantation walk every morning at 07:30'],
    rooms: [
      {
        suffix: 'deluxe',
        name: 'Coffee Grove Deluxe',
        roomType: 'Deluxe Room',
        description: 'Surrounded by shade-grown coffee estates with crisp mountain air and deck seating.',
        pricePerNight: 5400,
        maxGuests: 2,
        bedType: '1 King Bed',
        sizeSqFt: 420,
        totalInventory: 6,
        amenities: ['King Bed', 'Private Balcony', 'Mountain View', 'Coffee Maker', 'Breakfast Included'],
        images: [IMAGES.luxurySuite, IMAGES.mountainRetreat],
      },
      {
        suffix: 'suite',
        name: 'Lakeside Reflection Villa',
        roomType: 'Suite Room',
        description: 'A signature gabled timber villa mirroring the twilight lake waters.',
        pricePerNight: 9600,
        maxGuests: 3,
        bedType: '1 King Bed',
        sizeSqFt: 640,
        totalInventory: 4,
        amenities: ['King Bed', 'Pool View', 'Bathtub', 'Private Balcony', 'Breakfast Included'],
        images: [IMAGES.overwaterVilla, IMAGES.luxurySuite],
      },
      {
        suffix: 'family',
        name: 'Plantation Family Retreat',
        roomType: 'Family Room',
        description: 'Expansive hillside lodge ideal for multi-generational escapes above Salem.',
        pricePerNight: 12900,
        maxGuests: 5,
        bedType: '2 King Beds',
        sizeSqFt: 950,
        totalInventory: 3,
        amenities: ['Free Wi-Fi', 'Mountain View', 'Smart TV', 'Private Balcony', 'Breakfast Included'],
        images: [IMAGES.mountainRetreat, IMAGES.overwaterVilla],
      },
    ],
  },
  {
    id: 'hotel_munnar_hilltop',
    name: 'Hilltop Grand Residency',
    description:
      'Elevated among Kerala’s rolling tea gardens, Hilltop Grand Residency invites guests to unwind with Ayurvedic spa rituals, mist-draped balconies, organic spice kitchens, and endless mountain horizons.',
    address: '19 Pallivasal Tea Ridge',
    city: 'Munnar',
    state: 'Kerala',
    country: 'India',
    location: 'Munnar, Kerala',
    propertyType: 'Resort',
    starRating: 5,
    guestRating: 4.9,
    reviewCount: 405,
    badge: 'Best Seller',
    amenities: ['Free Wi-Fi', 'Spa & Wellness', 'Breakfast Included', 'Fireplace', 'Restaurant', 'Parking', 'Mountain View', '24/7 Concierge'],
    images: [IMAGES.mountainRetreat, IMAGES.overwaterVilla, IMAGES.luxurySuite],
    contactNumber: '+91 4865 230 780',
    contactEmail: 'reservations@hilltopmunnar.example',
    checkInTime: '14:00',
    checkOutTime: '11:00',
    policies: ['Ayurvedic consultation included for suite guests', 'Complimentary tea tasting daily at 16:30'],
    rooms: [
      {
        suffix: 'deluxe',
        name: 'Tea Garden Deluxe',
        roomType: 'Deluxe Room',
        description: 'Sunlight-drenched room overlooking manicured emerald tea terraces.',
        pricePerNight: 6200,
        maxGuests: 2,
        bedType: '1 King Bed',
        sizeSqFt: 440,
        totalInventory: 7,
        amenities: ['King Bed', 'Private Balcony', 'Mountain View', 'Coffee Maker', 'Free Wi-Fi'],
        images: [IMAGES.mountainRetreat, IMAGES.luxurySuite],
      },
      {
        suffix: 'premium',
        name: 'Misty Valley Premium',
        roomType: 'Premium Room',
        description: 'High-ridge room with wrap-around glass balcony and heated wooden flooring.',
        pricePerNight: 8800,
        maxGuests: 3,
        bedType: '1 King Bed',
        sizeSqFt: 580,
        totalInventory: 5,
        amenities: ['King Bed', 'Private Balcony', 'Mountain View', 'Breakfast Included', 'Mini Bar'],
        images: [IMAGES.luxurySuite, IMAGES.mountainRetreat],
      },
      {
        suffix: 'suite',
        name: 'Horizon Crest Suite',
        roomType: 'Suite Room',
        description: 'Signature panoramic suite with private soaking tub above the cloudline.',
        pricePerNight: 13800,
        maxGuests: 4,
        bedType: '1 Super King Bed',
        sizeSqFt: 820,
        totalInventory: 3,
        amenities: ['King Bed', 'Bathtub', 'Mountain View', 'Private Balcony', 'Breakfast Included', 'Safe Box'],
        images: [IMAGES.overwaterVilla, IMAGES.mountainRetreat],
      },
    ],
  },
];

export async function isCatalogSeeded(): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'meta', 'seed'));
    return snap.exists() && snap.data()?.seeded === true;
  } catch {
    return false;
  }
}

export async function seedDemoCatalog(ownerUid: string): Promise<{ hotels: number; rooms: number }> {
  try {
    const sentinelRef = doc(db, 'meta', 'seed');
    const sentinelSnap = await getDoc(sentinelRef);
    if (sentinelSnap.exists() && sentinelSnap.data()?.seeded === true) {
      return { hotels: 0, rooms: 0 };
    }

    const hotelsBatch = writeBatch(db);
    for (const tpl of DEMO_HOTELS_TEMPLATE) {
      const startingPrice = Math.min(...tpl.rooms.map((r) => r.pricePerNight));
      const hotelData: Record<string, unknown> = {
        hotelId: tpl.id,
        ownerId: ownerUid,
        name: tpl.name,
        description: tpl.description,
        address: tpl.address,
        city: tpl.city,
        state: tpl.state,
        country: tpl.country,
        location: tpl.location,
        propertyType: tpl.propertyType,
        starRating: tpl.starRating,
        guestRating: tpl.guestRating,
        reviewCount: tpl.reviewCount,
        startingPrice,
        amenities: tpl.amenities,
        images: tpl.images,
        contactNumber: tpl.contactNumber,
        contactEmail: tpl.contactEmail,
        checkInTime: tpl.checkInTime,
        checkOutTime: tpl.checkOutTime,
        policies: tpl.policies,
        isActive: true,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (tpl.badge) hotelData.badge = tpl.badge;

      hotelsBatch.set(doc(db, 'hotels', tpl.id), hotelData);
    }
    await hotelsBatch.commit();

    const roomsBatch = writeBatch(db);
    let roomCount = 0;

    for (const tpl of DEMO_HOTELS_TEMPLATE) {
      for (const room of tpl.rooms) {
        const roomId = `${tpl.id}_${room.suffix}`;
        const roomData = {
          roomId,
          hotelId: tpl.id,
          ownerId: ownerUid,
          name: room.name,
          roomType: room.roomType,
          description: room.description,
          pricePerNight: room.pricePerNight,
          maxGuests: room.maxGuests,
          bedType: room.bedType,
          sizeSqFt: room.sizeSqFt,
          totalInventory: room.totalInventory,
          amenities: room.amenities,
          images: room.images,
          isActive: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        roomsBatch.set(doc(db, 'rooms', roomId), roomData);
        roomCount += 1;
      }
    }

    roomsBatch.set(sentinelRef, { seeded: true, seededAt: serverTimestamp() });
    await roomsBatch.commit();

    return { hotels: DEMO_HOTELS_TEMPLATE.length, rooms: roomCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'meta/seed');
  }
}

/**
 * Pure read-only preview fallback for unseeded first-run states.
 * Never used as a substitute for Firestore once the catalog is seeded.
 */
export function getPreviewCatalog(): { hotels: Hotel[]; rooms: Room[] } {
  const hotels: Hotel[] = DEMO_HOTELS_TEMPLATE.map((tpl) => ({
    hotelId: tpl.id,
    ownerId: 'demo_preview',
    name: tpl.name,
    description: tpl.description,
    address: tpl.address,
    city: tpl.city,
    state: tpl.state,
    country: tpl.country,
    location: tpl.location,
    propertyType: tpl.propertyType,
    starRating: tpl.starRating,
    guestRating: tpl.guestRating,
    reviewCount: tpl.reviewCount,
    startingPrice: Math.min(...tpl.rooms.map((r) => r.pricePerNight)),
    badge: tpl.badge,
    amenities: tpl.amenities,
    images: tpl.images,
    contactNumber: tpl.contactNumber,
    contactEmail: tpl.contactEmail,
    checkInTime: tpl.checkInTime,
    checkOutTime: tpl.checkOutTime,
    policies: tpl.policies,
    isActive: true,
    isDemo: true,
  }));

  const rooms: Room[] = DEMO_HOTELS_TEMPLATE.flatMap((tpl) =>
    tpl.rooms.map((r) => ({
      roomId: `${tpl.id}_${r.suffix}`,
      hotelId: tpl.id,
      ownerId: 'demo_preview',
      name: r.name,
      roomType: r.roomType,
      description: r.description,
      pricePerNight: r.pricePerNight,
      maxGuests: r.maxGuests,
      bedType: r.bedType,
      sizeSqFt: r.sizeSqFt,
      totalInventory: r.totalInventory,
      amenities: r.amenities,
      images: r.images,
      isActive: true,
    }))
  );

  return { hotels, rooms };
}
