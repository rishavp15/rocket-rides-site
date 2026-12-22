import type {
  RentalDuration,
  VehicleAvailability,
  VehicleCategory,
} from "@/lib/format";

export interface VehicleRecord {
  id: string;
  slug: string;
  name: string;
  category: VehicleCategory;
  imageUrl: string;
  tagline: string;
  specs: string;
  dailyPrice: number | null;
  weeklyPrice: number | null;
  monthlyPrice: number | null;
  availability: VehicleAvailability;
  featured: boolean;
  sortOrder: number;
}

export interface RentalPlanRecord {
  id: string;
  code: RentalDuration;
  name: string;
  subtitle: string;
  billingCycle: string;
  price: number | null;
  pricePlaceholder: string;
  depositLabel: string;
  features: string;
  isPopular: boolean;
  sortOrder: number;
}

export interface TestimonialRecord {
  id: string;
  customerName: string;
  platform: string;
  city: string;
  avatarUrl?: string | null;
  quote: string;
  rating: number;
  isSample: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface SiteSettingsRecord {
  id: string;
  currencySymbol: string;
  whatsappNumber: string;
  phoneDisplay: string;
  phoneHref: string;
  businessEmail: string;
  businessAddress: string;
  mapsQuery: string;
  mapsEmbedNote: string;
}
