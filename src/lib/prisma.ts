import { PrismaClient } from "@prisma/client";
import {
  DEFAULT_RENTAL_PLANS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_VEHICLES,
} from "@/lib/seed-data";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  seededPromise: Promise<void> | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

async function runIdempotentSeed() {
  const [vehicleCount, planCount, testimonialCount, settings] =
    await Promise.all([
      prisma.vehicle.count(),
      prisma.rentalPlan.count(),
      prisma.testimonial.count(),
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
    ]);

  if (vehicleCount === 0) {
    for (const v of DEFAULT_VEHICLES) {
      await prisma.vehicle.upsert({
        where: { slug: v.slug },
        update: {},
        create: { ...v },
      });
    }
  }

  if (planCount === 0) {
    for (const p of DEFAULT_RENTAL_PLANS) {
      await prisma.rentalPlan.upsert({
        where: { code: p.code },
        update: {},
        create: { ...p },
      });
    }
  }

  if (testimonialCount === 0) {
    for (const t of DEFAULT_TESTIMONIALS) {
      await prisma.testimonial.create({ data: { ...t } });
    }
  }

  if (!settings) {
    await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });
  }
}

export async function ensureDatabaseSeeded(): Promise<void> {
  if (!globalForPrisma.seededPromise) {
    globalForPrisma.seededPromise = runIdempotentSeed().catch((err) => {
      globalForPrisma.seededPromise = undefined;
      throw err;
    });
  }
  return globalForPrisma.seededPromise;
}
