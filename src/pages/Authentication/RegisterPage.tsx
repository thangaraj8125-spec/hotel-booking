import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { AlertCircle, Lock, Mail, User } from 'lucide-react';
import { registerSchema } from '@/src/utils/validation';
import {
  getAuthErrorMessage,
  isEmailPasswordDisabledError,
  registerWithEmail,
  signInWithGoogle,
} from '@/src/services/authService';
import { Logo } from '@/src/components/common/Logo';
import { SmartImage } from '@/src/components/common/SmartImage';
import { IMAGES } from '@/src/utils/images';
import { useAuth } from '@/src/context/AuthContext';

type RegisterFormValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [providerDisabledNotice, setProviderDisabledNotice] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setProviderDisabledNotice(false);
    try {
      const profile = await registerWithEmail(values.fullName, values.email, values.password);
      await refreshProfile();
      toast.success(`Account created! Welcome, ${profile.fullName}.`);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      if (isEmailPasswordDisabledError(error)) {
        setProviderDisabledNotice(true);
      }
      toast.error(getAuthErrorMessage(error));
    }
  };

  const handleGoogleSignUp = async () => {
    setProviderDisabledNotice(false);
    setGoogleLoading(true);
    try {
      const profile = await signInWithGoogle();
      await refreshProfile();
      toast.success(`Welcome to QuickStay, ${profile.fullName}!`);
      navigate(profile.role === 'admin' || profile.role === 'owner' ? '/owner/dashboard' : '/dashboard', {
        replace: true,
      });
    } catch (error) {
      toast.error(getAuthErrorMessage(error));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2 items-stretch">
      <div className="hidden lg:block relative overflow-hidden bg-slate-900">
        <SmartImage
          src={IMAGES.mountainRetreat}
          alt="QuickStay hillside sanctuary"
          className="w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent p-12 flex flex-col justify-end">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-300 mb-3">
            Join QuickStay
          </p>
          <h2 className="font-serif text-4xl text-white font-semibold leading-tight max-w-md mb-3">
            Your next getaway begins here.
          </h2>
          <p className="text-sm text-white/80 max-w-md leading-relaxed">
            Create a customer account to save favourite stays, book securely, and track upcoming
            trips. Property-owner roles are granted separately through admin verification.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 sm:px-8 py-12 bg-slate-50/50">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 p-8 shadow-sm">
          <div className="mb-6">
            <Logo size="sm" />
            <h1 className="font-serif text-3xl font-semibold text-slate-900 mt-5">
              Create account
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Sign up to start booking verified hotels and resorts.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignUp}
            disabled={googleLoading}
            className="w-full h-11 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-800 flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
              <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"/>
              <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"/>
              <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
            </svg>
            {googleLoading ? 'Connecting...' : 'Sign up with Google'}
          </button>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs text-slate-400">or register with email</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {providerDisabledNotice && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Email/password registration is currently turned off in Firebase. Use{' '}
                <span className="font-semibold">Sign up with Google</span> above, or enable{' '}
                <span className="font-semibold">Email/Password</span> in{' '}
                <a
                  href="https://console.firebase.google.com/project/algebraic-toolbox-44flp/authentication/providers"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline text-amber-800 hover:text-amber-950"
                >
                  Firebase Console → Sign-in method
                </a>
                .
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Ananya Sharma"
                  {...register('fullName')}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>
              {errors.fullName && (
                <p className="text-xs text-rose-600 mt-1">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  {...register('email')}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    placeholder="••••••"
                    {...register('password')}
                    className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    placeholder="••••••"
                    {...register('confirmPassword')}
                    className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-rose-600 mt-1">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="gold-btn w-full h-11 rounded-full text-sm font-semibold disabled:opacity-60"
            >
              {isSubmitting ? 'Creating account...' : 'Create Customer Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-amber-700 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
