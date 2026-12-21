import React from 'react';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  CalendarRange,
  IndianRupee,
  LayoutDashboard,
  PlusCircle,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { DashboardNavItem, DashboardShell } from '@/src/components/dashboard/DashboardShell';
import { useAuth } from '@/src/context/AuthContext';

const BASE_NAV_ITEMS: DashboardNavItem[] = [
  { to: '/owner/dashboard', label: 'Dashboard Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
  { to: '/owner/properties', label: 'My Properties', icon: <Building2 className="w-4 h-4" />, end: true },
  { to: '/owner/properties/add', label: 'Add New Hotel', icon: <PlusCircle className="w-4 h-4" /> },
  { to: '/owner/rooms', label: 'Manage Rooms', icon: <BedDouble className="w-4 h-4" /> },
  { to: '/owner/bookings', label: 'Bookings', icon: <CalendarCheck className="w-4 h-4" /> },
  { to: '/owner/availability', label: 'Availability', icon: <CalendarRange className="w-4 h-4" /> },
  { to: '/owner/earnings', label: 'Earnings', icon: <IndianRupee className="w-4 h-4" /> },
  { to: '/owner/profile', label: 'Profile', icon: <Settings className="w-4 h-4" /> },
];

export const OwnerLayout: React.FC<{
  title: string;
  subtitle: string;
  children: React.ReactNode;
  headerAction?: React.ReactNode;
}> = ({ title, subtitle, children, headerAction }) => {
  const { isAdmin } = useAuth();
  const navItems: DashboardNavItem[] = isAdmin
    ? [
        ...BASE_NAV_ITEMS,
        { to: '/owner/settings', label: 'Platform Settings', icon: <ShieldCheck className="w-4 h-4" /> },
      ]
    : BASE_NAV_ITEMS;

  return (
    <DashboardShell
      title={title}
      subtitle={subtitle}
      roleLabel={isAdmin ? 'Admin & Owner Portal' : 'Owner Portal'}
      navItems={navItems}
      headerAction={headerAction}
    >
      {children}
    </DashboardShell>
  );
};
