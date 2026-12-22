"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, BatteryCharging, Check, ShieldCheck, Zap } from "lucide-react";
import type { RentalDuration } from "@/lib/format";
import type { RentalPlanRecord, SiteSettingsRecord } from "@/types/scotty";
import { HeroDepthCanvas } from "@/components/landing/HeroDepthCanvas";
import { Tilt3D } from "@/components/ui/Tilt3D";

interface HeroSectionProps {
  plans?: RentalPlanRecord[];
  settings?: SiteSettingsRecord;
  onSelectPlan: (duration: RentalDuration) => void;
  onBecomePartner?: () => void;
}

const STUDIO_MODELS = [
  {
    id: "volt-e1",
    label: "Volt E1",
    category: "Electric Scooter",
    metric: "110 km Range",
    highlight: "Zero Daily Fuel",
    image: "/images/vehicles/electric-scooter-volt.jpg",
    alt: "Rocket Volt E1 studio electric scooter",
  },
  {
    id: "glide-cargo",
    label: "Glide Cargo",
    category: "Cargo Electric Scooter",
    metric: "95 km Range",
    highlight: "Rear Cargo Rack",
    image: "/images/vehicles/electric-scooter-glide.jpg",
    alt: "Rocket Glide Cargo EV electric scooter",
  },
];

export function HeroSection({ onSelectPlan }: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STUDIO_MODELS[activeIndex];

  return (
    <section className="bg-obsidian-studio relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-24 pb-8 text-white sm:pt-28 sm:pb-10">
      <video
        src="/hero-video.mp4"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full origin-top-left scale-[1.15] object-cover object-[55%_top]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/45 to-slate-950/80"
      />



      <div className="site-container relative z-20 grid items-center gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-16">
        <div className="animate-fade-up pt-4 sm:pt-14 lg:col-span-6">
          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl xl:text-[4.25rem]">
            Reliable rides built for{" "}
            <span className="text-brand-gradient">daily delivery shifts.</span>
          </h1>
          <p className="mt-4 max-w-lg text-base font-medium text-slate-200 sm:text-lg">
            Zero fuel. Instant hub pickup. Built for riders who move fast.
          </p>
        </div>
      </div>

      <div className="site-container relative z-20 mx-auto mt-auto w-full max-w-3xl">
        <div className="mb-2 flex flex-col justify-start gap-3 sm:mb-6 sm:flex-row sm:items-center sm:gap-3.5">
          <a
            href="#booking"
            onClick={() => onSelectPlan("WEEKLY")}
            className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:opacity-95 active:scale-[0.99]"
          >
            Reserve a Vehicle
            <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="#vehicles"
            className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/35 hover:bg-white/10"
          >
            Browse Fleet
          </a>
        </div>

        <dl className="hidden w-full grid-cols-3 gap-6 border-t border-white/15 pt-6 sm:grid">
        <div className="flex items-start justify-center gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
          <div>
            <dt className="text-sm font-semibold text-white">
              Zero Down Payment
            </dt>
            <dd className="text-xs text-slate-300">No long-term EMIs</dd>
          </div>
        </div>
        <div className="flex items-start justify-center gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-aqua-400" />
          <div>
            <dt className="text-sm font-semibold text-white">
              Servicing Covered
            </dt>
            <dd className="text-xs text-slate-300">Routine hub upkeep</dd>
          </div>
        </div>
        <div className="flex items-start justify-center gap-2.5">
          <Zap className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
          <div>
            <dt className="text-sm font-semibold text-white">
              Quick Onboarding
            </dt>
            <dd className="text-xs text-slate-300">Simple KYC pickup</dd>
          </div>
        </div>
      </dl>
      </div>
    </section>
  );
}
