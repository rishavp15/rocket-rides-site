import { NextResponse } from "next/server";
import { ensureDatabaseSeeded, prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const vehicles = await prisma.vehicle.findMany({
      where: { category: "ELECTRIC_SCOOTER" },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ vehicles });
  } catch (error) {
    console.error("GET /api/vehicles error:", error);
    return NextResponse.json(
      { error: "Failed to load vehicles" },
      { status: 500 }
    );
  }
}
