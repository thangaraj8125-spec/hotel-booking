import React from 'react';
import {
  CalendarDays,
  Heart,
  History,
  LayoutDashboard,
  Plane,
  Settings,
} from 'lucide-react';
import { DashboardNavItem, DashboardShell } from '@/src/components/dashboard/DashboardShell';

const NAV_ITEMS: DashboardNavItem[] = [
  { to: '/dashboard', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
  { to: '/dashboard/bookings', label: 'My Bookings', icon: <CalendarDays className="w-4 h-4" /> },
  { to: '/dashboard/bookings?tab=upcoming', label: 'Upcoming Stays', icon: <Plane className="w-4 h-4" /> },
  { to: '/dashboard/bookings?tab=history', label: 'Booking History', icon: <History className="w-4 h-4" /> },
  { to: '/dashboard/favourites', label: 'Favourites', icon: <Heart className="w-4 h-4" /> },
  { to: '/dashboard/profile', label: 'Profile Settings', icon: <Settings className="w-4 h-4" /> },
];

export const CustomerLayout: React.FC<{
  title: string;
  subtitle: string;
  children: React.ReactNode;
  headerAction?: React.ReactNode;
}> = ({ title, subtitle, children, headerAction }) => (
  <DashboardShell
    title={title}
    subtitle={subtitle}
    roleLabel="Guest Account"
    navItems={NAV_ITEMS}
    headerAction={headerAction}
  >
    {children}
  </DashboardShell>
);
