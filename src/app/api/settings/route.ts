import { NextResponse } from "next/server";
import { ensureDatabaseSeeded, prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json(
      { error: "Failed to load site settings" },
      { status: 500 }
    );
  }
}
