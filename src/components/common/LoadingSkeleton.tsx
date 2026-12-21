import React from 'react';

export const HotelCardSkeleton: React.FC = () => (
  <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden animate-pulse">
    <div className="aspect-[4/3] bg-slate-200" />
    <div className="p-4 space-y-3">
      <div className="h-4 bg-slate-200 rounded w-3/4" />
      <div className="h-3 bg-slate-200 rounded w-1/2" />
      <div className="h-3 bg-slate-200 rounded w-2/3" />
      <div className="pt-2 flex items-center justify-between">
        <div className="h-5 bg-slate-200 rounded w-24" />
        <div className="h-8 bg-slate-200 rounded-full w-28" />
      </div>
    </div>
  </div>
);

export const TableRowSkeleton: React.FC<{ cols?: number }> = ({ cols = 5 }) => (
  <tr className="animate-pulse">
    {Array.from({ length: cols }).map((_, idx) => (
      <td key={idx} className="px-4 py-3.5">
        <div className="h-4 bg-slate-200 rounded w-full max-w-[140px]" />
      </td>
    ))}
  </tr>
);
