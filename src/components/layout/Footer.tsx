import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { Logo } from '@/src/components/common/Logo';
import { subscribeNewsletter } from '@/src/services/miscService';
import { newsletterSchema } from '@/src/utils/validation';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = newsletterSchema.safeParse({ email });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || 'Enter a valid email');
      return;
    }
    setSubmitting(true);
    try {
      await subscribeNewsletter(parsed.data.email);
      toast.success('Thank you for subscribing to QuickStay updates.');
      setEmail('');
    } catch {
      toast.error('Could not save subscription right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-slate-50/70 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <Logo />
            <p className="text-sm text-slate-600 leading-relaxed max-w-xs">
              Discover India’s most extraordinary places to stay — from misty hill-station
              retreats to heritage palaces and private coastal villas.
            </p>
            <div className="flex items-center gap-3 pt-1 text-slate-700">
              {['Facebook', 'X', 'Instagram', 'YouTube', 'LinkedIn'].map((network) => (
                <a
                  key={network}
                  href="#stay-inspired"
                  aria-label={network}
                  className="w-8 h-8 rounded-full border border-slate-200 bg-white flex items-center justify-center text-xs font-bold text-slate-700 hover:border-amber-400 hover:text-slate-900 transition-colors"
                >
                  {network === 'LinkedIn' ? 'in' : network.charAt(0)}
                </a>
              ))}
            </div>
          </div>

          {/* Company column */}
          <div className="lg:col-span-2 lg:border-l lg:border-slate-200/80 lg:pl-8">
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-900 mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li><Link to="/about" className="hover:text-slate-900">About</Link></li>
              <li><Link to="/hotels" className="hover:text-slate-900">Explore Hotels</Link></li>
              <li><Link to="/about" className="hover:text-slate-900">Partners</Link></li>
              <li><Link to="/owner/dashboard" className="hover:text-slate-900">Host Portal</Link></li>
              <li><Link to="/contact" className="hover:text-slate-900">Careers</Link></li>
            </ul>
          </div>

          {/* Support column */}
          <div className="lg:col-span-3 lg:border-l lg:border-slate-200/80 lg:pl-8">
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-900 mb-4">
              Support
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li><Link to="/contact" className="hover:text-slate-900">Help Center</Link></li>
              <li><Link to="/about" className="hover:text-slate-900">Safety Information</Link></li>
              <li><Link to="/about" className="hover:text-slate-900">Cancellation Options</Link></li>
              <li><Link to="/contact" className="hover:text-slate-900">Contact Us</Link></li>
              <li><Link to="/dashboard/bookings" className="hover:text-slate-900">Manage Bookings</Link></li>
            </ul>
          </div>

          {/* Newsletter column */}
          <div className="lg:col-span-3 lg:border-l lg:border-slate-200/80 lg:pl-8">
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-900 mb-4">
              Stay Updated
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              Subscribe to our newsletter for travel inspiration and special offers.
            </p>
            <form onSubmit={handleSubscribe} className="flex items-center">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="flex-1 min-w-0 h-10 px-3.5 rounded-l-lg border border-r-0 border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
                required
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe"
                className="gold-btn h-10 w-11 rounded-r-lg flex items-center justify-center shrink-0 disabled:opacity-60"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-medium text-slate-700">© {new Date().getFullYear()} QuickStay. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-slate-900">Privacy</Link>
            <span aria-hidden="true">|</span>
            <Link to="/about" className="hover:text-slate-900">Terms</Link>
            <span aria-hidden="true">|</span>
            <Link to="/hotels" className="hover:text-slate-900">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
