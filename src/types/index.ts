export type UserRole = "customer" | "admin";

export type DestinationName =
  | "Nathia Gali"
  | "Ayubia"
  | "Changla Gali"
  | "Dunga Gali"
  | "Khaira Gali"
  | "Other Galiyat Locations";

export type PropertyCategory =
  | "Luxury Hotels"
  | "Mountain Resorts"
  | "Private Villas"
  | "Family Cottages"
  | "Luxury Chalets"
  | "Holiday Homes";

export type BookingStatus = "Pending" | "Confirmed" | "Cancelled" | "Completed";
export type PaymentStatus = "Unpaid" | "Pending" | "Paid" | "Refunded" | "Failed";
export type PaymentMethod =
  | "pay_at_property"
  | "bank_transfer"
  | "jazzcash"
  | "easypaisa"
  | "card";

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  fullName: string;
  phone: string;
  cnic?: string;
  address?: string;
  emailVerified: boolean;
  verificationToken?: string;
  resetToken?: string;
  resetTokenExpiresAt?: string;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  phone: string;
  cnic?: string;
  address?: string;
  emailVerified: boolean;
  createdAt: string;
}

export interface PropertyImage {
  id: string;
  url: string;
  alt: string;
  isPrimary?: boolean;
}

export interface Property {
  id: string;
  slug: string;
  name: string;
  destination: DestinationName;
  category: PropertyCategory;
  shortDescription: string;
  description: string;
  pricePerNight: number;
  cleaningFee: number;
  taxPercent: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  totalRooms: number;
  amenities: string[];
  images: PropertyImage[];
  checkInTime: string;
  checkOutTime: string;
  houseRules: string[];
  cancellationPolicy: string;
  cnicRequired: boolean;
  address: string;
  latitude: number;
  longitude: number;
  availabilityStatus: "Available" | "Limited" | "Unavailable";
  isFeatured: boolean;
  isPublished: boolean;
  isDemoListing: boolean;
  createdAt: string;
}

export interface Booking {
  id: string;
  bookingReference: string;
  propertyId: string;
  propertyName: string;
  propertySlug: string;
  propertyImage: string;
  destination: string;
  userId?: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  roomsCount: number;
  nightlyRate: number;
  subtotal: number;
  cleaningFee: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestCnic?: string;
  specialRequests?: string;
  isDemoBooking: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  propertyId: string;
  propertyName: string;
  userId?: string;
  authorName: string;
  rating: number;
  comment: string;
  isVerifiedStay: boolean;
  status: "Pending" | "Approved" | "Hidden";
  createdAt: string;
}

export interface Experience {
  id: string;
  title: string;
  category: string;
  location: string;
  duration: string;
  description: string;
  imageUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: "New" | "Reviewed" | "Replied";
  createdAt: string;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  imageUrl: string;
  propertySlug?: string;
}

export interface WebsiteSettings {
  brandName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  officeAddress: string;
  mapEmbedQuery: string;
  currency: string;
  defaultTaxPercent: number;
  bookingPolicy: string;
  cancellationPolicy: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    youtube: string;
    linkedin: string;
  };
  paymentMethods: {
    payAtPropertyEnabled: boolean;
    bankTransferEnabled: boolean;
    bankDetails: string;
    jazzCashConfigured: boolean;
    easypaisaConfigured: boolean;
    cardGatewayConfigured: boolean;
  };
  heroSlides: HeroSlide[];
}

export interface StoreData {
  users: User[];
  properties: Property[];
  bookings: Booking[];
  reviews: Review[];
  wishlists: Record<string, string[]>;
  experiences: Experience[];
  contactMessages: ContactMessage[];
  newsletterSubscribers: string[];
  settings: WebsiteSettings;
}
