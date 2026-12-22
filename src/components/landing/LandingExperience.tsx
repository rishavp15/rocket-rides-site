"use client";

import React, { useState } from "react";
import { AVAILABILITY_META, type RentalDuration } from "@/lib/format";
import type {
  RentalPlanRecord,
  SiteSettingsRecord,
  VehicleRecord,
} from "@/types/scotty";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { PlatformTicker } from "@/components/landing/PlatformTicker";
import { VehicleShowcase } from "@/components/landing/VehicleShowcase";
import { RentalPlans } from "@/components/landing/RentalPlans";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { BookingSection } from "@/components/landing/BookingSection";
import { LeadershipSection } from "@/components/landing/LeadershipSection";
import { AppDownloadSection } from "@/components/landing/AppDownloadSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { Footer } from "@/components/landing/Footer";
import { FloatingWhatsApp } from "@/components/landing/FloatingWhatsApp";
import { TrackBookingModal } from "@/components/landing/TrackBookingModal";

interface LandingExperienceProps {
  vehicles: VehicleRecord[];
  plans: RentalPlanRecord[];
  settings: SiteSettingsRecord;
}

export function LandingExperience({
  vehicles,
  plans,
  settings,
}: LandingExperienceProps) {
  const firstBookable =
    vehicles.find((v) => AVAILABILITY_META[v.availability]?.bookable)?.id ??
    vehicles[0]?.id ??
    "";

  const [selectedVehicleId, setSelectedVehicleId] =
    useState<string>(firstBookable);
  const [selectedDuration, setSelectedDuration] =
    useState<RentalDuration>("WEEKLY");
  const [selectedPlatform, setSelectedPlatform] = useState<string>("Swiggy");
  const [trackModalOpen, setTrackModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar
        settings={settings}
        onOpenTrackModal={() => setTrackModalOpen(true)}
      />

      <main className="flex-1">
        <HeroSection onSelectPlan={(duration) => setSelectedDuration(duration)} />

        <PlatformTicker />

        <VehicleShowcase
          vehicles={vehicles}
          settings={settings}
          onBookVehicle={(vehicleId) => setSelectedVehicleId(vehicleId)}
        />

        <RentalPlans
          plans={plans}
          settings={settings}
          onSelectPlan={(duration) => setSelectedDuration(duration)}
        />

        <HowItWorks />

        <BookingSection
          vehicles={vehicles}
          settings={settings}
          selectedVehicleId={selectedVehicleId}
          selectedDuration={selectedDuration}
          selectedPlatform={selectedPlatform}
          onVehicleChange={setSelectedVehicleId}
          onDurationChange={setSelectedDuration}
          onPlatformChange={setSelectedPlatform}
          onOpenTrackModal={() => setTrackModalOpen(true)}
        />

        <LeadershipSection />

        <AppDownloadSection />

        <FaqSection />
      </main>

      <Footer settings={settings} />
      <FloatingWhatsApp settings={settings} />
      <TrackBookingModal
        open={trackModalOpen}
        onClose={() => setTrackModalOpen(false)}
      />
    </div>
  );
}
