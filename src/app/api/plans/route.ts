import { NextResponse } from "next/server";
import { ensureDatabaseSeeded, prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const plans = await prisma.rentalPlan.findMany({
      where: { code: { in: ["WEEKLY", "MONTHLY"] } },
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json({ plans });
  } catch (error) {
    console.error("GET /api/plans error:", error);
    return NextResponse.json(
      { error: "Failed to load rental plans" },
      { status: 500 }
    );
  }
}
