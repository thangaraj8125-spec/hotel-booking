import { addDays, differenceInCalendarDays, format, isValid, parseISO } from 'date-fns';

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function tomorrowISO(): string {
  return format(addDays(new Date(), 1), 'yyyy-MM-dd');
}

export function defaultCheckOutISO(): string {
  return format(addDays(new Date(), 3), 'yyyy-MM-dd');
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = parseISO(checkIn);
  const end = parseISO(checkOut);
  if (!isValid(start) || !isValid(end)) return 0;
  return Math.max(0, differenceInCalendarDays(end, start));
}

export function getStayDates(checkIn: string, checkOut: string): string[] {
  const nights = calculateNights(checkIn, checkOut);
  const start = parseISO(checkIn);
  const dates: string[] = [];
  for (let i = 0; i < nights; i++) {
    dates.push(format(addDays(start, i), 'yyyy-MM-dd'));
  }
  return dates;
}

export function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const parsed = parseISO(dateStr);
  if (!isValid(parsed)) return dateStr;
  return format(parsed, 'MMM d, yyyy');
}

export function formatShortDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const parsed = parseISO(dateStr);
  if (!isValid(parsed)) return dateStr;
  return format(parsed, 'MMM d');
}

export function formatTimestamp(ts: unknown): string {
  if (!ts) return '—';
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return format((ts as { toDate: () => Date }).toDate(), 'MMM d, yyyy');
  }
  if (ts instanceof Date && isValid(ts)) {
    return format(ts, 'MMM d, yyyy');
  }
  if (typeof ts === 'string') {
    return formatDisplayDate(ts);
  }
  return '—';
}

export function isUpcomingStay(checkInDate: string, bookingStatus: string): boolean {
  if (bookingStatus === 'cancelled' || bookingStatus === 'rejected' || bookingStatus === 'completed') {
    return false;
  }
  return checkInDate >= todayISO();
}

export function canCancelBooking(checkInDate: string, bookingStatus: string): boolean {
  if (bookingStatus !== 'pending' && bookingStatus !== 'confirmed') return false;
  return checkInDate >= todayISO();
}
