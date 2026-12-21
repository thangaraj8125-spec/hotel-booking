import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Upload } from 'lucide-react';
import { CustomerLayout } from './CustomerLayout';
import { useAuth } from '@/src/context/AuthContext';
import { profileSchema } from '@/src/utils/validation';
import { updateUserProfile } from '@/src/services/authService';
import { uploadImageFile } from '@/src/services/storageService';

type ProfileFormValues = {
  fullName: string;
  phone?: string;
  photoURL?: string;
};

export const CustomerProfilePage: React.FC = () => {
  const { firebaseUser, profile, refreshProfile } = useAuth();
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: profile?.fullName || '',
      phone: profile?.phone || '',
      photoURL: profile?.photoURL || '',
    },
  });

  const photoURL = watch('photoURL');

  useEffect(() => {
    if (profile) {
      setValue('fullName', profile.fullName || '');
      setValue('phone', profile.phone || '');
      setValue('photoURL', profile.photoURL || '');
    }
  }, [profile, setValue]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !firebaseUser) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(
        `users/${firebaseUser.uid}/avatar/${Date.now()}_${file.name}`,
        file
      );
      setValue('photoURL', url);
      toast.success('Photo uploaded! Click Save Changes to update your profile.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: ProfileFormValues) => {
    if (!firebaseUser) return;
    try {
      await updateUserProfile(firebaseUser.uid, values);
      await refreshProfile();
      toast.success('Profile updated successfully.');
    } catch {
      toast.error('Could not save profile changes.');
    }
  };

  return (
    <CustomerLayout
      title="Profile Settings"
      subtitle="Update your contact information and profile image."
    >
      <div className="max-w-2xl bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-5 pb-6 border-b border-slate-100 mb-6">
          {photoURL ? (
            <img
              src={photoURL}
              alt={profile?.fullName || 'Avatar'}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border border-slate-200"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-800 text-xl font-bold flex items-center justify-center">
              {(profile?.fullName || firebaseUser?.email || 'U').charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-base font-bold text-slate-900">{profile?.fullName}</p>
            <p className="text-xs text-slate-500">{firebaseUser?.email}</p>
            <label className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading...' : 'Upload Photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                className="sr-only"
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full name</label>
            <input
              type="text"
              {...register('fullName')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
            {errors.fullName && (
              <p className="text-xs text-rose-600 mt-1">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email address (read-only)
            </label>
            <input
              type="email"
              value={firebaseUser?.email || ''}
              readOnly
              className="w-full h-11 px-3.5 rounded-xl border border-slate-100 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Phone number
            </label>
            <input
              type="tel"
              placeholder="+91 98765 43210"
              {...register('phone')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
            {errors.phone && (
              <p className="text-xs text-rose-600 mt-1">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Profile image URL (optional)
            </label>
            <input
              type="url"
              placeholder="https://..."
              {...register('photoURL')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
            {errors.photoURL && (
              <p className="text-xs text-rose-600 mt-1">{errors.photoURL.message}</p>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="gold-btn px-7 py-2.5 rounded-full text-sm font-semibold disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </CustomerLayout>
  );
};
