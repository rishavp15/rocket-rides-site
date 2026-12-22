export type VehicleCategory = "ELECTRIC_SCOOTER";
export type VehicleAvailability = "AVAILABLE" | "LIMITED" | "MAINTENANCE" | "BOOKED_OUT";
export type RentalDuration = "WEEKLY" | "MONTHLY";
export type BookingStatus = "PENDING" | "CONFIRMED" | "ACTIVE" | "COMPLETED" | "CANCELLED";

export const VEHICLE_CATEGORY_META: Record<
  VehicleCategory,
  { label: string; shortLabel: string; badgeClass: string }
> = {
  ELECTRIC_SCOOTER: {
    label: "Electric Scooters",
    shortLabel: "Electric Scooter",
    badgeClass: "bg-brand-50 text-brand-700 border-brand-200",
  },
};

export const AVAILABILITY_META: Record<
  VehicleAvailability,
  { label: string; dotClass: string; badgeClass: string; bookable: boolean }
> = {
  AVAILABLE: {
    label: "Available Now",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    bookable: true,
  },
  LIMITED: {
    label: "Limited Units",
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    bookable: true,
  },
  MAINTENANCE: {
    label: "In Servicing",
    dotClass: "bg-slate-400",
    badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
    bookable: false,
  },
  BOOKED_OUT: {
    label: "Booked Out",
    dotClass: "bg-rose-500",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    bookable: false,
  },
};

export const DURATION_META: Record<RentalDuration, { label: string; unit: string }> = {
  WEEKLY: { label: "Weekly Plan", unit: "week" },
  MONTHLY: { label: "Monthly Plan", unit: "month" },
};

export const BOOKING_STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: "Pending Review",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  CONFIRMED: {
    label: "Confirmed",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
  ACTIVE: {
    label: "Active Rental",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  COMPLETED: {
    label: "Completed",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

export const DELIVERY_PLATFORMS = [
  "Swiggy",
  "Zomato",
  "Blinkit",
  "Zepto",
  "Amazon",
  "Flipkart",
  "Other",
] as const;

export function safeParseStringArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
    }
  } catch {
    // Fallback for pipe-separated values if edited manually
    return value
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export function isPlaceholderText(value: string | null | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /\[.*\]|placeholder|editable|scottyrent\.example/i.test(trimmed);
}

export function formatCurrencyAmount(
  amount: number | null | undefined,
  currencySymbol: string,
  placeholderText: string
): { display: string; isPlaceholder: boolean } {
  if (typeof amount === "number" && Number.isFinite(amount) && amount > 0) {
    return {
      display: `${currencySymbol}${amount.toLocaleString("en-IN")}`,
      isPlaceholder: false,
    };
  }
  return {
    display: isPlaceholderText(placeholderText) ? "Rate on Request" : placeholderText,
    isPlaceholder: true,
  };
}

export function formatPublicContactValue(
  value: string | null | undefined,
  fallback: string
): { display: string; isFallback: boolean } {
  if (isPlaceholderText(value)) {
    return { display: fallback, isFallback: true };
  }
  return { display: value!.trim(), isFallback: false };
}

export function buildWhatsAppUrl(rawPhone: string, message: string): string {
  const digits = rawPhone.replace(/\D/g, "") || "919034045111";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function slugifyVehicleName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
