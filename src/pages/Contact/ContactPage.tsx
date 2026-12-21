import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { contactSchema } from '@/src/utils/validation';
import { submitContactMessage } from '@/src/services/miscService';

type ContactValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactValues) => {
    try {
      await submitContactMessage(values);
      setSubmitted(true);
      reset();
      toast.success('Message sent! Our hospitality team will reply shortly.');
    } catch {
      toast.error('Could not send message. Please try again.');
    }
  };

  return (
    <div className="bg-slate-50/50 py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#E5A21A] mb-2">
            Contact Us
          </p>
          <h1 className="font-serif text-4xl font-bold text-slate-900">
            How can we help plan your stay?
          </h1>
          <p className="text-sm text-slate-600 mt-3 leading-relaxed">
            Reach out for reservation support, group bookings, or to request verified hotel-owner
            onboarding on QuickStay.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Email Support</h2>
                <p className="text-sm text-slate-600 mt-0.5">concierge@quickstay.example</p>
                <p className="text-xs text-slate-400 mt-1">Replies within 2 business hours</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Guest Desk</h2>
                <p className="text-sm text-slate-600 mt-0.5 tabular-nums">+91 44 4020 8899</p>
                <p className="text-xs text-slate-400 mt-1">Daily · 08:00 to 22:00 IST</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Hospitality Studio</h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-7 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h2 className="text-xl font-bold text-slate-900">Thank you for reaching out</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Your message has been securely saved. A QuickStay specialist will follow up via
                  email shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="gold-btn px-5 py-2 rounded-full text-sm font-semibold mt-2"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full name
                    </label>
                    <input
                      type="text"
                      placeholder="Your name"
                      {...register('name')}
                      className="w-full h-11 px-4 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
                    />
                    {errors.name && (
                      <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email address
                    </label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      {...register('email')}
                      className="w-full h-11 px-4 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
                    />
                    {errors.email && (
                      <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    placeholder="Booking help, host onboarding request..."
                    {...register('subject')}
                    className="w-full h-11 px-4 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
                  />
                  {errors.subject && (
                    <p className="text-xs text-rose-600 mt-1">{errors.subject.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Message
                  </label>
                  <textarea
                    rows={5}
                    placeholder="Tell us how we can assist..."
                    {...register('message')}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none resize-none"
                  />
                  {errors.message && (
                    <p className="text-xs text-rose-600 mt-1">{errors.message.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="gold-btn px-7 py-3 rounded-full text-sm font-semibold disabled:opacity-60"
                >
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
