import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  User,
  Menu,
  X,
  LogOut,
  Heart,
  CalendarDays,
  LayoutDashboard,
  Building2,
  ChevronDown,
} from 'lucide-react';
import { Logo } from '@/src/components/common/Logo';
import { useAuth } from '@/src/context/AuthContext';

export const Navbar: React.FC = () => {
  const { firebaseUser, profile, isOwnerOrAdmin, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navLinks = [
    { to: '/', label: 'Home', end: true },
    { to: '/hotels', label: 'Hotels' },
    { to: '/dashboard/bookings', label: 'My Bookings' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 h-16 transition-all duration-200 ${
        isHome && !scrolled
          ? 'bg-white/75 backdrop-blur-md border-b border-white/40'
          : 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)]'
      }`}
    >
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <Logo />

        {/* Zone 2: Primary navigation links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-slate-900 after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-[2px] after:bg-[#F5B72F] after:rounded-full'
                    : 'text-slate-600 hover:text-slate-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Single primary action / user menu */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {isOwnerOrAdmin ? (
            <Link
              to="/owner/dashboard"
              className="text-sm font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0 px-2.5 py-1.5"
            >
              Owner Portal
            </Link>
          ) : (
            <Link
              to={firebaseUser ? '/contact' : '/register'}
              className="text-sm font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0 px-2.5 py-1.5"
            >
              Become a Host
            </Link>
          )}

          {firebaseUser ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-slate-300 shadow-xs text-sm font-medium text-slate-800 whitespace-nowrap shrink-0"
              >
                {profile?.photoURL ? (
                  <img
                    src={profile.photoURL}
                    alt={profile.fullName}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold flex items-center justify-center">
                    {(profile?.fullName || firebaseUser.email || 'U').charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[110px] truncate">
                  {profile?.fullName?.split(' ')[0] || 'Account'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {profile?.fullName || 'Guest'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{firebaseUser.email}</p>
                    <p className="text-[11px] font-medium text-amber-700 capitalize mt-0.5">
                      {profile?.role || 'customer'} account
                    </p>
                  </div>
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <LayoutDashboard className="w-4 h-4 text-slate-400" />
                    Customer Dashboard
                  </Link>
                  <Link
                    to="/dashboard/bookings"
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <CalendarDays className="w-4 h-4 text-slate-400" />
                    My Bookings
                  </Link>
                  <Link
                    to="/dashboard/favourites"
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Heart className="w-4 h-4 text-slate-400" />
                    Favourites
                  </Link>
                  {isOwnerOrAdmin && (
                    <Link
                      to="/owner/dashboard"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-amber-800 bg-amber-50/50 hover:bg-amber-50"
                    >
                      <Building2 className="w-4 h-4 text-amber-600" />
                      Owner Dashboard
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 mt-1 border-t border-slate-100"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white border border-slate-800/80 text-slate-900 text-sm font-semibold shadow-[0_2px_8px_rgba(15,23,42,0.08)] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-4 h-4" />
              Login
            </Link>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-xl text-slate-800 hover:bg-slate-100"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 shadow-lg px-4 py-4 space-y-1">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-xl text-sm font-medium ${
                  isActive ? 'bg-amber-50 text-slate-900' : 'text-slate-600 hover:bg-slate-50'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 mt-2 border-t border-slate-100 space-y-2">
            {firebaseUser ? (
              <>
                <Link
                  to="/dashboard"
                  className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Customer Dashboard
                </Link>
                {isOwnerOrAdmin && (
                  <Link
                    to="/owner/dashboard"
                    className="block px-3 py-2.5 rounded-xl text-sm font-medium text-amber-800 bg-amber-50"
                  >
                    Owner Dashboard
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  className="flex-1 text-center px-4 py-2.5 rounded-full border border-slate-800 text-sm font-semibold text-slate-900"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="flex-1 text-center gold-btn px-4 py-2.5 rounded-full text-sm font-semibold"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
