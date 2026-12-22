import React from "react";
import { formatPublicContactValue } from "@/lib/format";
import { ensureDatabaseSeeded, prisma } from "@/lib/prisma";
import { LandingExperience } from "@/components/landing/LandingExperience";
import type {
  RentalPlanRecord,
  SiteSettingsRecord,
  VehicleRecord,
} from "@/types/scotty";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureDatabaseSeeded();

  const [vehiclesRaw, plansRaw, settingsRaw] = await Promise.all([
    prisma.vehicle.findMany({
      where: { category: "ELECTRIC_SCOOTER" },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.rentalPlan.findMany({
      where: { code: { in: ["WEEKLY", "MONTHLY"] } },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.siteSettings.findUnique({
      where: { id: "default" },
    }),
  ]);

  const vehicles = vehiclesRaw as unknown as VehicleRecord[];
  const plans = plansRaw as unknown as RentalPlanRecord[];
  const settings: SiteSettingsRecord = settingsRaw ?? {
    id: "default",
    currencySymbol: "₹",
    whatsappNumber: "919034045111",
    phoneDisplay: "+91 90340 45111",
    phoneHref: "+919034045111",
    businessEmail: "rocketrides315@gmail.com",
    businessAddress: "Bengaluru Service Hub",
    mapsQuery: "Bengaluru, India",
    mapsEmbedNote:
      "Pickup and maintenance support available at our local service hub.",
  };

  const publicEmail = formatPublicContactValue(
    settings.businessEmail,
    "rocketrides315@gmail.com"
  ).display;
  const publicPhone = formatPublicContactValue(
    settings.phoneDisplay,
    "+91 90340 45111"
  ).display;
  const publicAddress = formatPublicContactValue(
    settings.businessAddress,
    "Bengaluru Service Hub"
  ).display;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Rocket Rides",
    description:
      "Affordable and hassle-free electric scooter rentals for delivery partners and gig workers.",
    slogan: "Your Ride. Your Work. Your Earnings.",
    email: publicEmail,
    telephone: publicPhone,
    address: {
      "@type": "PostalAddress",
      streetAddress: publicAddress,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingExperience
        vehicles={vehicles}
        plans={plans}
        settings={settings}
      />
    </>
  );
}
