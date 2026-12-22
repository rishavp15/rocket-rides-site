import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { ensureDatabaseSeeded, prisma } from "@/lib/prisma";
import { bookingCreateSchema } from "@/lib/validation";
import { AVAILABILITY_META, type VehicleAvailability } from "@/lib/format";

function generateBookingReference(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `SR-${yy}${mm}-${suffix}`;
}

export async function POST(request: Request) {
  try {
    await ensureDatabaseSeeded();
    const body = await request.json();
    const parsed = bookingCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid booking details",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id: parsed.data.vehicleId },
    });

    if (!vehicle || vehicle.category !== "ELECTRIC_SCOOTER") {
      return NextResponse.json(
        { error: "Selected electric scooter was not found. Please refresh and choose again." },
        { status: 400 }
      );
    }

    const availability =
      AVAILABILITY_META[vehicle.availability as VehicleAvailability];
    if (availability && !availability.bookable) {
      return NextResponse.json(
        {
          error: `${vehicle.name} is currently ${availability.label.toLowerCase()}. Please choose another available vehicle.`,
        },
        { status: 400 }
      );
    }

    const referenceCode = generateBookingReference();
    const booking = await prisma.booking.create({
      data: {
        referenceCode,
        fullName: parsed.data.fullName,
        mobileNumber: parsed.data.mobileNumber,
        city: parsed.data.city,
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        rentalDuration: parsed.data.rentalDuration,
        deliveryPlatform: parsed.data.deliveryPlatform,
        preferredStartDate: parsed.data.preferredStartDate,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        booking: {
          referenceCode: booking.referenceCode,
          fullName: booking.fullName,
          city: booking.city,
          vehicleName: booking.vehicleName,
          rentalDuration: booking.rentalDuration,
          deliveryPlatform: booking.deliveryPlatform,
          preferredStartDate: booking.preferredStartDate,
          status: booking.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "Unable to submit booking right now. Please try again." },
      { status: 500 }
    );
  }
}
