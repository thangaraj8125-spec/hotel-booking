import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeft, Upload } from 'lucide-react';
import { OwnerLayout } from './OwnerLayout';
import { useAuth } from '@/src/context/AuthContext';
import { createHotel, getHotelById, updateHotel } from '@/src/services/hotelService';
import { uploadImageFile } from '@/src/services/storageService';
import { propertySchema } from '@/src/utils/validation';
import { HOTEL_AMENITIES, IMAGE_PRESETS } from '@/src/utils/images';
import { PropertyType } from '@/src/types';

type PropertyFormValues = {
  name: string;
  description: string;
  address?: string;
  city: string;
  state: string;
  country: string;
  propertyType: PropertyType;
  starRating: number;
  startingPrice: number;
  badge?: string;
  contactNumber?: string;
  contactEmail?: string;
  checkInTime: string;
  checkOutTime: string;
  imageUrl: string;
};

export const OwnerPropertyFormPage: React.FC = () => {
  const { hotelId } = useParams<{ hotelId?: string }>();
  const isEdit = Boolean(hotelId);
  const navigate = useNavigate();
  const { firebaseUser } = useAuth();

  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([
    'Free Wi-Fi',
    'Breakfast Included',
    'Parking',
  ]);
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PropertyFormValues>({
    resolver: zodResolver(propertySchema) as never,
    defaultValues: {
      country: 'India',
      propertyType: 'Resort',
      starRating: 4,
      startingPrice: 5500,
      checkInTime: '14:00',
      checkOutTime: '11:00',
      imageUrl: IMAGE_PRESETS[0].url,
    },
  });

  const currentImage = watch('imageUrl');

  useEffect(() => {
    if (!hotelId) return;
    getHotelById(hotelId)
      .then((h) => {
        if (!h) return;
        setValue('name', h.name);
        setValue('description', h.description);
        setValue('address', h.address || '');
        setValue('city', h.city);
        setValue('state', h.state);
        setValue('country', h.country);
        setValue('propertyType', (h.propertyType || 'Resort') as PropertyType);
        setValue('starRating', h.starRating);
        setValue('startingPrice', h.startingPrice);
        setValue('badge', h.badge || '');
        setValue('contactNumber', h.contactNumber || '');
        setValue('contactEmail', h.contactEmail || '');
        setValue('checkInTime', h.checkInTime);
        setValue('checkOutTime', h.checkOutTime);
        setValue('imageUrl', h.images[0] || IMAGE_PRESETS[0].url);
        setSelectedAmenities(h.amenities || []);
        setIsActive(h.isActive);
      })
      .catch(console.error);
  }, [hotelId, setValue]);

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !firebaseUser) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(
        `hotels/${firebaseUser.uid}/${hotelId || 'new'}/${Date.now()}_${file.name}`,
        file
      );
      setValue('imageUrl', url);
      toast.success('Hotel image uploaded.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: PropertyFormValues) => {
    if (!firebaseUser) return;
    try {
      const payload = {
        name: values.name,
        description: values.description,
        address: values.address || '',
        city: values.city,
        state: values.state,
        country: values.country,
        location: `${values.city}, ${values.state}`,
        propertyType: values.propertyType,
        starRating: Number(values.starRating),
        startingPrice: Number(values.startingPrice),
        ...(values.badge ? { badge: values.badge } : {}),
        amenities: selectedAmenities,
        images: [values.imageUrl],
        contactNumber: values.contactNumber || '',
        contactEmail: values.contactEmail || '',
        checkInTime: values.checkInTime,
        checkOutTime: values.checkOutTime,
        isActive,
      };

      if (isEdit && hotelId) {
        await updateHotel(hotelId, payload);
        toast.success('Property updated successfully.');
      } else {
        await createHotel(firebaseUser.uid, payload);
        toast.success('New hotel property created!');
      }
      navigate('/owner/properties');
    } catch (err) {
      console.error(err);
      toast.error('Failed to save property. Please check fields and try again.');
    }
  };

  return (
    <OwnerLayout
      title={isEdit ? 'Edit Property' : 'Add New Hotel'}
      subtitle="Configure property details, amenities, pricing, and imagery."
    >
      <Link
        to="/owner/properties"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Properties
      </Link>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="max-w-3xl bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 space-y-6"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Hotel Name</label>
            <input
              type="text"
              placeholder="e.g. Emerald Mist Resort"
              {...register('name')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
            <textarea
              rows={4}
              placeholder="Describe the setting, hospitality style, and highlights..."
              {...register('description')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none resize-none"
            />
            {errors.description && (
              <p className="text-xs text-rose-600 mt-1">{errors.description.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Street Address</label>
            <input
              type="text"
              {...register('address')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">City</label>
            <input
              type="text"
              {...register('city')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
            {errors.city && <p className="text-xs text-rose-600 mt-1">{errors.city.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">State</label>
            <input
              type="text"
              {...register('state')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
            {errors.state && <p className="text-xs text-rose-600 mt-1">{errors.state.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Country</label>
            <input
              type="text"
              {...register('country')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Property Type</label>
            <select
              {...register('propertyType')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-amber-400 focus:outline-none"
            >
              {['Resort', 'Hotel', 'Villa', 'Heritage', 'Boutique', 'Suites'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Star Rating</label>
            <select
              {...register('starRating')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-amber-400 focus:outline-none"
            >
              {[5, 4, 3, 2, 1].map((s) => (
                <option key={s} value={s}>{s} Stars</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Starting Price (INR / night)
            </label>
            <input
              type="number"
              {...register('startingPrice')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums focus:border-amber-400 focus:outline-none"
            />
            {errors.startingPrice && (
              <p className="text-xs text-rose-600 mt-1">{errors.startingPrice.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Check-in Time</label>
            <input
              type="text"
              {...register('checkInTime')}
              placeholder="14:00"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Check-out Time</label>
            <input
              type="text"
              {...register('checkOutTime')}
              placeholder="11:00"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Contact Phone</label>
            <input
              type="text"
              {...register('contactNumber')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Badge (Optional)</label>
            <select
              {...register('badge')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-amber-400 focus:outline-none"
            >
              <option value="">None</option>
              <option value="Best Seller">Best Seller</option>
              <option value="New">New</option>
            </select>
          </div>
        </div>

        {/* Cover image */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <label className="block text-xs font-semibold text-slate-700">Cover Image</label>
          <div className="flex flex-wrap gap-2">
            {IMAGE_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setValue('imageUrl', p.url)}
                className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                  currentImage === p.url
                    ? 'border-amber-400 bg-amber-50 text-slate-900 font-semibold'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              {...register('imageUrl')}
              className="flex-1 min-w-[220px] h-10 px-3 rounded-xl border border-slate-200 text-xs focus:border-amber-400 focus:outline-none"
            />
            <label className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading...' : 'Upload File'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                className="sr-only"
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        {/* Amenities */}
        <div className="pt-4 border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-700 mb-3">Amenities</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {HOTEL_AMENITIES.map((amenity) => (
              <label
                key={amenity}
                className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedAmenities.includes(amenity)}
                  onChange={() => toggleAmenity(amenity)}
                  className="w-4 h-4 rounded accent-[#F5B72F]"
                />
                {amenity}
              </label>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-800 pt-2">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-4 h-4 rounded accent-[#F5B72F]"
          />
          Publish property (visible to guests in search)
        </label>

        <div className="pt-4 flex items-center gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="gold-btn px-7 py-2.5 rounded-full text-sm font-semibold disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Property'}
          </button>
          <Link
            to="/owner/properties"
            className="px-5 py-2.5 rounded-full border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </Link>
        </div>
      </form>
    </OwnerLayout>
  );
};
