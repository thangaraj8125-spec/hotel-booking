import React, { useState } from 'react';
import { Building2 } from 'lucide-react';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-amber-50/40 to-slate-200 text-slate-400 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 mb-1.5 opacity-60" />
        <span className="text-xs font-medium text-slate-500 px-3 text-center line-clamp-1">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};
