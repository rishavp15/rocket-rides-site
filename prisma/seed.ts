import { PrismaClient } from "@prisma/client";
import {
  DEFAULT_RENTAL_PLANS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_VEHICLES,
} from "../src/lib/seed-data.ts";

const prisma = new PrismaClient();

async function main() {
  for (const v of DEFAULT_VEHICLES) {
    await prisma.vehicle.upsert({
      where: { slug: v.slug },
      update: {},
      create: { ...v },
    });
  }

  for (const p of DEFAULT_RENTAL_PLANS) {
    await prisma.rentalPlan.upsert({
      where: { code: p.code },
      update: {},
      create: { ...p },
    });
  }

  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    for (const t of DEFAULT_TESTIMONIALS) {
      await prisma.testimonial.create({ data: { ...t } });
    }
  }

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  console.log("Database seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
