import React from 'react';
import { CheckCircle2, Clock, XCircle, Ban, BadgeCheck, AlertCircle } from 'lucide-react';
import { BookingStatus, PaymentStatus } from '@/src/types';

export const BookingStatusBadge: React.FC<{ status: BookingStatus }> = ({ status }) => {
  const config: Record<BookingStatus, { label: string; cls: string; icon: React.ReactNode }> = {
    confirmed: {
      label: 'Confirmed',
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    pending: {
      label: 'Pending',
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: <Clock className="w-3.5 h-3.5" />,
    },
    completed: {
      label: 'Completed',
      cls: 'bg-sky-50 text-sky-700 border-sky-200',
      icon: <BadgeCheck className="w-3.5 h-3.5" />,
    },
    cancelled: {
      label: 'Cancelled',
      cls: 'bg-slate-100 text-slate-600 border-slate-200',
      icon: <Ban className="w-3.5 h-3.5" />,
    },
    rejected: {
      label: 'Rejected',
      cls: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: <XCircle className="w-3.5 h-3.5" />,
    },
  };

  const item = config[status] || config.pending;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${item.cls}`}
    >
      {item.icon}
      {item.label}
    </span>
  );
};

export const PaymentStatusBadge: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  const config: Record<PaymentStatus, { label: string; cls: string; icon: React.ReactNode }> = {
    demo_paid: {
      label: 'Demo Paid',
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    paid: {
      label: 'Paid',
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    pending: {
      label: 'Pending',
      cls: 'bg-slate-100 text-slate-700 border-slate-200',
      icon: <Clock className="w-3.5 h-3.5" />,
    },
    failed: {
      label: 'Failed',
      cls: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: <AlertCircle className="w-3.5 h-3.5" />,
    },
    refunded: {
      label: 'Refunded',
      cls: 'bg-sky-50 text-sky-700 border-sky-200',
      icon: <BadgeCheck className="w-3.5 h-3.5" />,
    },
  };

  const item = config[status] || config.pending;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${item.cls}`}
    >
      {item.icon}
      {item.label}
    </span>
  );
};
