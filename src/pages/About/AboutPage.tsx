import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, MapPin, ShieldCheck } from 'lucide-react';
import { SmartImage } from '@/src/components/common/SmartImage';
import { IMAGES } from '@/src/utils/images';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-white">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-2 gap-12 items-stretch">
          <div className="flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#E5A21A] mb-3">
              About QuickStay
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-slate-900 leading-tight">
              Curated hospitality for unhurried journeys.
            </h1>
            <p className="mt-5 text-base text-slate-600 leading-relaxed">
              QuickStay connects discerning travelers with handpicked hill-station cottages,
              heritage palaces, urban suites, and beachfront resorts across India. Every listing is
              structured with real-time room inventory, transparent GST breakdowns, and direct
              booking history.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-6 pt-8 border-t border-slate-200">
              <div>
                <p className="font-serif text-3xl font-bold text-slate-900 tabular-nums">8+</p>
                <p className="text-xs text-slate-500 mt-1">Flagship properties</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-bold text-slate-900 tabular-nums">24+</p>
                <p className="text-xs text-slate-500 mt-1">Room categories</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-bold text-slate-900 tabular-nums">4.9</p>
                <p className="text-xs text-slate-500 mt-1">Average guest rating</p>
              </div>
            </div>
            <div className="mt-8">
              <Link
                to="/hotels"
                className="gold-btn inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold"
              >
                Explore Our Stays
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden bg-slate-100 min-h-[340px]">
            <SmartImage
              src={IMAGES.heritagePalace}
              alt="QuickStay sandstone palace courtyard"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-slate-50 border-y border-slate-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-7 space-y-3">
            <ShieldCheck className="w-6 h-6 text-[#D99B16]" />
            <h2 className="text-lg font-bold text-slate-900 font-sans">Transparent & Safe</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Role-based access controls, protected owner portals, and atomic Firestore transactions
              safeguard every guest reservation from overbooking.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-7 space-y-3">
            <MapPin className="w-6 h-6 text-[#D99B16]" />
            <h2 className="text-lg font-bold text-slate-900 font-sans">Thoughtful Locations</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              From Ooty and Kodaikanal’s cool eucalyptus ridges to South Goa’s quiet shoreline, we
              focus on memorable destinations rather than endless clutter.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-7 space-y-3">
            <Award className="w-6 h-6 text-[#D99B16]" />
            <h2 className="text-lg font-bold text-slate-900 font-sans">Built for Hosts Too</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Verified property owners manage listings, room inventory, nightly availability, and
              reservations cleanly inside a dedicated Owner Dashboard.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
