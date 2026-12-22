import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureDatabaseSeeded, prisma } from "@/lib/prisma";

const trackSchema = z.object({
  ref: z.string().trim().min(5, "Enter a valid booking reference code").max(30),
  mobile: z
    .string()
    .trim()
    .refine(
      (v) => v.replace(/\D/g, "").length >= 10,
      "Enter your 10-digit registered mobile number"
    ),
});

export async function GET(request: Request) {
  try {
    await ensureDatabaseSeeded();
    const { searchParams } = new URL(request.url);
    const parsed = trackSchema.safeParse({
      ref: searchParams.get("ref") ?? "",
      mobile: searchParams.get("mobile") ?? "",
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid lookup parameters" },
        { status: 400 }
      );
    }

    const refNormalized = parsed.data.ref.toUpperCase();
    const mobileTail = parsed.data.mobile.replace(/\D/g, "").slice(-10);

    const booking = await prisma.booking.findUnique({
      where: { referenceCode: refNormalized },
      select: {
        referenceCode: true,
        fullName: true,
        mobileNumber: true,
        city: true,
        vehicleName: true,
        rentalDuration: true,
        deliveryPlatform: true,
        preferredStartDate: true,
        status: true,
        createdAt: true,
      },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "No booking found matching that reference code and mobile number." },
        { status: 404 }
      );
    }

    const storedTail = booking.mobileNumber.replace(/\D/g, "").slice(-10);
    if (storedTail !== mobileTail) {
      return NextResponse.json(
        { error: "No booking found matching that reference code and mobile number." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      booking: {
        referenceCode: booking.referenceCode,
        firstName: booking.fullName.split(" ")[0] || "Rider",
        city: booking.city,
        vehicleName: booking.vehicleName,
        rentalDuration: booking.rentalDuration,
        deliveryPlatform: booking.deliveryPlatform,
        preferredStartDate: booking.preferredStartDate,
        status: booking.status,
        createdAt: booking.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("GET /api/bookings/track error:", error);
    return NextResponse.json(
      { error: "Unable to check booking status right now." },
      { status: 500 }
    );
  }
}
