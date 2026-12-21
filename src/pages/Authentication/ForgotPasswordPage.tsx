import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { forgotPasswordSchema } from '@/src/utils/validation';
import {
  getAuthErrorMessage,
  isEmailPasswordDisabledError,
  resetPassword,
} from '@/src/services/authService';
import { Logo } from '@/src/components/common/Logo';

export const ForgotPasswordPage: React.FC = () => {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [providerDisabledNotice, setProviderDisabledNotice] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: { email: string }) => {
    setProviderDisabledNotice(false);
    try {
      await resetPassword(values.email);
      setSentTo(values.email);
      toast.success('Password reset instructions sent.');
    } catch (error) {
      if (isEmailPasswordDisabledError(error)) {
        setProviderDisabledNotice(true);
      }
      toast.error(getAuthErrorMessage(error));
    }
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center px-4 py-16 bg-slate-50/50">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
        <Logo size="sm" />
        <h1 className="font-serif text-3xl font-semibold text-slate-900 mt-5">Reset password</h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          Enter your account email and we’ll send you a secure reset link.
        </p>

        {providerDisabledNotice && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Email/password auth is turned off in Firebase. Please sign in with{' '}
              <span className="font-semibold">Google</span>, or enable{' '}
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

        {sentTo ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className="text-sm font-semibold text-emerald-900">Check your inbox</p>
            <p className="text-xs text-emerald-700">
              We sent a password reset link to <span className="font-medium">{sentTo}</span>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="gold-btn w-full h-11 rounded-full text-sm font-semibold disabled:opacity-60"
            >
              {isSubmitting ? 'Sending link...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
