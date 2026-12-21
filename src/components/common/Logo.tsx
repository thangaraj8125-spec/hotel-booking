import React from 'react';
import { Link } from 'react-router-dom';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 'md' }) => {
  const iconSize = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}
      aria-label="QuickStay home"
    >
      <span
        className={`${iconSize} rounded-xl flex items-center justify-center shadow-sm shrink-0`}
        style={{ background: 'linear-gradient(135deg, #FBD266 0%, #F5B72F 60%, #E5A21A 100%)' }}
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1H9V5Z" />
          <rect x="4" y="6" width="16" height="14" rx="2.5" />
          <path d="M7.5 14.5h9" />
          <path d="M7.5 14.5v-2a1.5 1.5 0 0 1 1.5-1.5h6a1.5 1.5 0 0 1 1.5 1.5v2" />
          <path d="M8.5 14.5v2.5M15.5 14.5v2.5" />
        </svg>
      </span>
      <span className={`${textSize} font-bold tracking-tight leading-none font-sans`}>
        <span className="text-slate-900">Quick</span>
        <span className="text-[#F5B72F]">Stay</span>
      </span>
    </Link>
  );
};
