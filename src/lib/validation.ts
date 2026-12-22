import { z } from "zod";
import { DELIVERY_PLATFORMS } from "@/lib/format";

export const bookingCreateSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(80),
  mobileNumber: z
    .string()
    .trim()
    .refine(
      (val) => {
        const digits = val.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 15;
      },
      { message: "Enter a valid 10 to 15 digit mobile number" }
    ),
  city: z.string().trim().min(2, "Please enter your city").max(60),
  vehicleId: z.string().trim().min(1, "Please select a preferred electric scooter"),
  rentalDuration: z.enum(["WEEKLY", "MONTHLY"]),
  deliveryPlatform: z.enum(DELIVERY_PLATFORMS),
  preferredStartDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid start date")
    .refine(
      (dateStr) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const chosen = new Date(`${dateStr}T00:00:00`);
        // Allow today's date in any timezone (-1 day slack for UTC offsets)
        const minAllowed = new Date(today.getTime() - 24 * 60 * 60 * 1000);
        return !Number.isNaN(chosen.getTime()) && chosen >= minAllowed;
      },
      { message: "Start date cannot be in the past" }
    ),
});
