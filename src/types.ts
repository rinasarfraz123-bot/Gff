export type ListingPurpose = 'For Sale' | 'For Rent';
export type CategoryGroup = 'Residential' | 'Commercial';
export type PropertyType =
  | 'House'
  | 'Apartment'
  | 'Flat'
  | 'Villa'
  | 'Residential Plot'
  | 'Shop'
  | 'Office'
  | 'Commercial Building'
  | 'Warehouse'
  | 'Commercial Plot';

export type AreaUnit = 'Sq. Yards' | 'Sq. Ft.' | 'Kanal' | 'Marla';
export type FurnishedStatus = 'Furnished' | 'Unfurnished' | 'Semi-Furnished' | 'Not Applicable';
export type AvailabilityStatus = 'Available' | 'Under Offer' | 'Sold' | 'Rented';
export type EnquiryStatus = 'New' | 'Contacted' | 'Closed';
export type EnquiryType = 'property' | 'general' | 'sell_submission';
export type AdminRole = 'super_admin' | 'editor';

export interface Property {
  id: number;
  refCode: string;
  title: string;
  description: string;
  price: number;
  location: string;
  propertyType: PropertyType;
  categoryGroup: CategoryGroup;
  purpose: ListingPurpose;
  bedrooms: number;
  bathrooms: number;
  areaValue: number;
  areaUnit: AreaUnit;
  areaSqft: number;
  plotSize: string;
  floorInfo: string;
  parkingInfo: string;
  furnishedStatus: FurnishedStatus;
  amenities: string[];
  images: string[];
  isFeatured: boolean;
  isPublished: boolean;
  isDemo: boolean;
  availabilityStatus: AvailabilityStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: number;
  enquiryType: EnquiryType;
  customerName: string;
  phone: string;
  email: string;
  propertyId: number | null;
  propertyRef: string;
  propertyTitle: string;
  message: string;
  submissionDetails: Record<string, unknown>;
  status: EnquiryStatus;
  internalNotes: string;
  createdAt: string;
}

export interface ServiceItem {
  id: number;
  title: string;
  description: string;
  iconName: string;
  sortOrder: number;
}

export interface TestimonialItem {
  id: number;
  quote: string;
  authorLabel: string;
  contextLabel: string;
  isPlaceholder: boolean;
  isPublished: boolean;
  createdAt: string;
}

export interface SiteContent {
  heroHeadline: string;
  heroSubtext: string;
  aboutHeadline: string;
  aboutIntro: string;
  aboutMission: string;
  aboutVision: string;
  aboutValues: string;
  businessAddress: string;
  businessPhone: string;
  whatsappNumber: string;
  closingTime: string;
  socialFacebook: string;
  socialInstagram: string;
  socialLinkedin: string;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: AdminRole;
  createdAt?: string;
}

export interface PropertyFilterState {
  purpose: '' | ListingPurpose;
  categoryGroup: '' | CategoryGroup;
  propertyType: '' | PropertyType;
  location: string;
  minPrice: string;
  maxPrice: string;
  bedrooms: string;
  bathrooms: string;
  minAreaSqft: string;
  maxAreaSqft: string;
  furnishedStatus: '' | FurnishedStatus;
  search: string;
  sort: 'latest' | 'price_asc' | 'price_desc' | 'area_desc';
}
