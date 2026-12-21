import React from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/src/context/AuthContext';

export const OwnerRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { firebaseUser, isOwnerOrAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Verifying host permissions...</p>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  if (!isOwnerOrAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6 py-16 bg-slate-50">
        <div className="max-w-lg w-full bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 mb-5">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-slate-900 mb-2">
            Host Access Required
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            The QuickStay Owner Dashboard is restricted to verified hotel owners and
            administrators. For security, accounts cannot self-assign the owner role from the
            browser—host access is granted through an administrative approval process.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              Go to Customer Dashboard
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Request Host Approval
            </Link>
          </div>
          <div className="mt-6 pt-5 border-t border-slate-100">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to QuickStay Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
