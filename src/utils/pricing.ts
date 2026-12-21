export const TAX_RATE_LOW = 0.12; // 12% GST for rooms <= ₹7,500/night
export const TAX_RATE_HIGH = 0.18; // 18% GST for rooms > ₹7,500/night

export interface PriceBreakdown {
  pricePerNight: number;
  numberOfRooms: number;
  numberOfNights: number;
  subtotal: number;
  taxRate: number;
  taxes: number;
  totalAmount: number;
}

export function calculatePriceBreakdown(
  pricePerNight: number,
  numberOfRooms: number,
  numberOfNights: number
): PriceBreakdown {
  const safePrice = Math.max(0, Math.round(pricePerNight));
  const safeRooms = Math.max(1, Math.round(numberOfRooms));
  const safeNights = Math.max(1, Math.round(numberOfNights));
  const subtotal = safePrice * safeRooms * safeNights;
  const taxRate = safePrice > 7500 ? TAX_RATE_HIGH : TAX_RATE_LOW;
  const taxes = Math.round(subtotal * taxRate);
  const totalAmount = subtotal + taxes;

  return {
    pricePerNight: safePrice,
    numberOfRooms: safeRooms,
    numberOfNights: safeNights,
    subtotal,
    taxRate,
    taxes,
    totalAmount,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
