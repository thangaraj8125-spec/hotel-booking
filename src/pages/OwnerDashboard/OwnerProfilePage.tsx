import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ShieldCheck, Upload } from 'lucide-react';
import { OwnerLayout } from './OwnerLayout';
import { useAuth } from '@/src/context/AuthContext';
import { profileSchema } from '@/src/utils/validation';
import { updateUserProfile } from '@/src/services/authService';
import { uploadImageFile } from '@/src/services/storageService';

type ProfileFormValues = {
  fullName: string;
  phone?: string;
  photoURL?: string;
};

export const OwnerProfilePage: React.FC = () => {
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

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !firebaseUser) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(
        `users/${firebaseUser.uid}/avatar/${Date.now()}_${file.name}`,
        file
      );
      setValue('photoURL', url);
      toast.success('Photo uploaded. Save changes to apply.');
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
      toast.success('Owner profile updated.');
    } catch {
      toast.error('Failed to update profile.');
    }
  };

  return (
    <OwnerLayout
      title="Host Profile"
      subtitle="Manage your property-owner account details."
    >
      <div className="max-w-2xl bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            {photoURL ? (
              <img
                src={photoURL}
                alt={profile?.fullName || 'Owner'}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-800 text-xl font-bold flex items-center justify-center">
                {(profile?.fullName || 'O').charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-base font-bold text-slate-900">{profile?.fullName}</p>
              <p className="text-xs text-slate-500">{firebaseUser?.email}</p>
              <label className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Uploading...' : 'Change Photo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleUpload}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 capitalize">
            <ShieldCheck className="w-3.5 h-3.5" />
            {profile?.role}
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full name</label>
            <input
              {...register('fullName')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
            {errors.fullName && (
              <p className="text-xs text-rose-600 mt-1">{errors.fullName.message}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone</label>
            <input
              {...register('phone')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="gold-btn px-7 py-2.5 rounded-full text-sm font-semibold disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </OwnerLayout>
  );
};
