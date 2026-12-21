import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-6 py-16 bg-slate-50/50">
      <div className="max-w-md text-center">
        <p className="text-sm font-bold text-[#E5A21A] tracking-widest uppercase">404</p>
        <h1 className="font-serif text-4xl font-bold text-slate-900 mt-2">Page not found</h1>
        <p className="text-sm text-slate-600 mt-3 leading-relaxed">
          The destination or page you’re looking for doesn’t exist or may have moved.
        </p>
        <div className="mt-7 flex items-center justify-center gap-3">
          <Link
            to="/"
            className="gold-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            to="/hotels"
            className="px-6 py-2.5 rounded-full border border-slate-300 text-sm font-medium text-slate-700 hover:bg-white"
          >
            Explore Hotels
          </Link>
        </div>
      </div>
    </div>
  );
};
