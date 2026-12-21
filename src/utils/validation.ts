import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').max(160),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required').max(100),
    email: z.string().trim().email('Enter a valid email address').max(160),
    password: z.string().min(6, 'Password must be at least 6 characters').max(128),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').max(160),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  phone: z.string().trim().max(24).optional().or(z.literal('')),
  photoURL: z
    .string()
    .trim()
    .max(600)
    .refine(
      (val) => !val || val.startsWith('https://') || val.startsWith('/src/assets/') || val.startsWith('/assets/'),
      'Use a valid https:// image URL'
    )
    .optional()
    .or(z.literal('')),
});

export const bookingGuestSchema = z.object({
  guestName: z.string().trim().min(2, 'Guest full name is required').max(100),
  guestEmail: z.string().trim().email('Valid email is required').max(160),
  guestPhone: z
    .string()
    .trim()
    .min(6, 'Enter a valid phone number')
    .max(24, 'Phone number is too long'),
  specialRequests: z.string().trim().max(500).optional().or(z.literal('')),
});

export const propertySchema = z.object({
  name: z.string().trim().min(2, 'Property name is required').max(120),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  address: z.string().trim().max(240).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'City is required').max(60),
  state: z.string().trim().min(2, 'State is required').max(60),
  country: z.string().trim().min(2, 'Country is required').max(60),
  propertyType: z.enum(['Resort', 'Hotel', 'Villa', 'Heritage', 'Boutique', 'Suites']),
  starRating: z.coerce.number().min(1).max(5),
  startingPrice: z.coerce.number().min(100, 'Price must be at least ₹100').max(1000000),
  badge: z.string().trim().max(30).optional().or(z.literal('')),
  contactNumber: z.string().trim().max(30).optional().or(z.literal('')),
  contactEmail: z.string().trim().email('Invalid email').max(160).optional().or(z.literal('')),
  checkInTime: z.string().trim().min(2).max(20),
  checkOutTime: z.string().trim().min(2).max(20),
  imageUrl: z.string().trim().min(1, 'At least one image URL is required').max(600),
});

export const roomSchema = z.object({
  hotelId: z.string().trim().min(1, 'Select a property'),
  name: z.string().trim().min(2, 'Room name is required').max(100),
  roomType: z.enum(['Standard Room', 'Deluxe Room', 'Premium Room', 'Suite Room', 'Family Room']),
  description: z.string().trim().min(10, 'Add a brief room description').max(1200),
  pricePerNight: z.coerce.number().min(100, 'Price must be at least ₹100').max(1000000),
  maxGuests: z.coerce.number().min(1).max(16),
  bedType: z.string().trim().min(2, 'Bed type is required').max(60),
  sizeSqFt: z.coerce.number().min(80).max(10000).optional(),
  totalInventory: z.coerce.number().min(1, 'At least 1 room required').max(500),
  imageUrl: z.string().trim().min(1, 'Image URL is required').max(600),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Your name is required').max(100),
  email: z.string().trim().email('Enter a valid email address').max(160),
  subject: z.string().trim().min(2, 'Subject is required').max(140),
  message: z.string().trim().min(10, 'Please share at least 10 characters').max(1500),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').max(160),
});

export function generateDocId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  const stamp = Date.now().toString(36);
  return `${prefix}_${stamp}_${random}`.replace(/[^a-zA-Z0-9_-]/g, '');
}
