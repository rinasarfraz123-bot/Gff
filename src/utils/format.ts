import { AreaUnit, ListingPurpose } from '../types.ts';

export const KARACHI_LOCATIONS = [
  'Korangi / Allahwala Town',
  'DHA Karachi',
  'Clifton',
  'PECHS',
  'Bahria Town Karachi',
  'Gulshan-e-Iqbal',
  'Gulistan-e-Johar',
  'Bahadurabad',
  'North Nazimabad',
  'Shahrah-e-Faisal',
  'Scheme 33',
  'Malir Cantt',
] as const;

export const RESIDENTIAL_TYPES = [
  'House',
  'Apartment',
  'Flat',
  'Villa',
  'Residential Plot',
] as const;

export const COMMERCIAL_TYPES = [
  'Shop',
  'Office',
  'Commercial Building',
  'Warehouse',
  'Commercial Plot',
] as const;

export const ALL_PROPERTY_TYPES = [...RESIDENTIAL_TYPES, ...COMMERCIAL_TYPES] as const;

export function formatPKR(amount: number, purpose?: ListingPurpose): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'Price on Request';
  }
  let formatted = '';
  if (amount >= 10_000_000) {
    const crore = amount / 10_000_000;
    formatted = `PKR ${crore % 1 === 0 ? crore.toFixed(0) : crore.toFixed(2)} Crore`;
  } else if (amount >= 100_000) {
    const lac = amount / 100_000;
    formatted = `PKR ${lac % 1 === 0 ? lac.toFixed(0) : lac.toFixed(2)} Lac`;
  } else {
    formatted = `PKR ${amount.toLocaleString('en-PK')}`;
  }
  return purpose === 'For Rent' ? `${formatted} / month` : formatted;
}

export function formatArea(value: number, unit: AreaUnit): string {
  const num = Number.isFinite(value) ? value : 0;
  return `${num.toLocaleString('en-PK')} ${unit}`;
}

export function convertToSqft(value: number, unit: AreaUnit): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  switch (unit) {
    case 'Sq. Yards':
      return value * 9;
    case 'Sq. Ft.':
      return value;
    case 'Kanal':
      return value * 5445;
    case 'Marla':
      return value * 272.25;
    default:
      return value;
  }
}

export function buildWhatsAppUrl(
  whatsappNumber: string,
  customMessage?: string
): string {
  const cleaned = whatsappNumber.replace(/[^0-9]/g, '') || '923362842584';
  const defaultMessage =
    'Hello MOHSIN ESTATE, I am interested in your property services. Please share more information.';
  const text = encodeURIComponent(customMessage || defaultMessage);
  return `https://wa.me/${cleaned}?text=${text}`;
}

export function buildPropertyWhatsAppUrl(
  whatsappNumber: string,
  propertyTitle: string,
  refCode: string
): string {
  const msg = `Hello MOHSIN ESTATE, I am interested in "${propertyTitle}" (Reference ID: ${refCode}). Please share more details.`;
  return buildWhatsAppUrl(whatsappNumber, msg);
}

export function sanitizeExternalUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function buildTelHref(phone: string): string {
  const cleaned = (phone || '+923362842584').replace(/[^0-9+]/g, '');
  return `tel:${cleaned}`;
}
