import { NextResponse } from "next/server";
import { ensureDatabaseSeeded, prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const testimonials = await prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    });

    return NextResponse.json({ testimonials });
  } catch (error) {
    console.error("GET /api/testimonials error:", error);
    return NextResponse.json(
      { error: "Failed to load testimonials" },
      { status: 500 }
    );
  }
}
