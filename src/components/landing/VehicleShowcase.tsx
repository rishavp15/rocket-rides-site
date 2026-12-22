"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import {
  AVAILABILITY_META,
  VEHICLE_CATEGORY_META,
  formatCurrencyAmount,
  safeParseStringArray,
} from "@/lib/format";
import type { SiteSettingsRecord, VehicleRecord } from "@/types/scotty";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Tilt3D } from "@/components/ui/Tilt3D";

interface VehicleShowcaseProps {
  vehicles: VehicleRecord[];
  settings: SiteSettingsRecord;
  onBookVehicle: (vehicleId: string) => void;
}

export function VehicleShowcase({
  vehicles,
  settings,
  onBookVehicle,
}: VehicleShowcaseProps) {
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (v.category !== "ELECTRIC_SCOOTER") return false;
      if (onlyAvailable && v.availability !== "AVAILABLE") return false;
      return true;
    });
  }, [vehicles, onlyAvailable]);

  const gridColsClass =
    filteredVehicles.length >= 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2";

  return (
    <section id="vehicles" className="bg-white py-16 sm:py-22">
      <div className="site-container">
        <ScrollReveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                Electric Scooter Fleet
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
                Electric scooters built for full-day shifts
              </h2>
              <p className="mt-2.5 text-base text-slate-600">
                Choose from our road-ready electric scooter models inspected for
                commercial delivery work with zero daily fuel cost.
              </p>
            </div>

            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setOnlyAvailable((prev) => !prev)}
                aria-pressed={onlyAvailable}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  onlyAvailable
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    onlyAvailable ? "bg-brand-600" : "bg-slate-400"
                  }`}
                />
                Available Only
              </button>
            </div>
          </div>
        </ScrollReveal>

        {filteredVehicles.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
            <p className="text-sm font-medium text-slate-600">
              No electric scooters match this filter right now. Turn off
              Available Only to see all models.
            </p>
          </div>
        ) : (
          <div className={`perspective-1200 mt-10 grid gap-6 ${gridColsClass}`}>
            {filteredVehicles.map((vehicle, idx) => {
              const categoryMeta =
                VEHICLE_CATEGORY_META[vehicle.category] ??
                VEHICLE_CATEGORY_META.ELECTRIC_SCOOTER;
              const availMeta = AVAILABILITY_META[vehicle.availability];
              const specs = safeParseStringArray(vehicle.specs).slice(0, 3);

              const weekly = formatCurrencyAmount(
                vehicle.weeklyPrice,
                settings.currencySymbol,
                "Rate on Request"
              );
              const monthly = formatCurrencyAmount(
                vehicle.monthlyPrice,
                settings.currencySymbol,
                "Rate on Request"
              );
              const hasNumericRates =
                !weekly.isPlaceholder || !monthly.isPlaceholder;

              return (
                <ScrollReveal
                  key={vehicle.id}
                  delayMs={Math.min(idx * 70, 350)}
                  className="h-full"
                >
                  <Tilt3D
                    maxTilt={4.5}
                    glareOpacity={0.1}
                    scaleOnHover={1.015}
                    className="h-full rounded-2xl"
                  >
                    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_32px_-12px_rgba(7,25,41,0.1)] transition duration-300 hover:border-slate-300 hover:shadow-[0_24px_48px_-14px_rgba(7,25,41,0.18)]">
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                        <Image
                          src={vehicle.imageUrl}
                          alt={`${vehicle.name} — ${categoryMeta.shortLabel}`}
                          fill
                          className="object-cover transition duration-700 ease-out group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                        <span
                          className={`absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-xs backdrop-blur-md ${availMeta.badgeClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${availMeta.dotClass} ${
                              vehicle.availability === "AVAILABLE"
                                ? "animate-pulse"
                                : ""
                            }`}
                          />
                          {availMeta.label}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                          {categoryMeta.shortLabel}
                        </p>
                        <h3 className="mt-1 text-xl font-bold text-forest-950">
                          {vehicle.name}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                          {vehicle.tagline}
                        </p>

                        <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                          {specs.map((spec) => (
                            <li
                              key={spec}
                              className="flex items-center gap-2 text-xs font-medium text-slate-700"
                            >
                              <Check className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                              <span>{spec}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-5 flex flex-1 flex-col justify-end">
                          <div className="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5">
                            {hasNumericRates ? (
                              <div className="flex items-center justify-between text-xs">
                                <div>
                                  <span className="text-slate-500">Weekly </span>
                                  <span className="font-mono font-bold tabular-nums text-forest-950">
                                    {weekly.display}
                                  </span>
                                </div>
                                <div className="h-3 w-px bg-slate-200" />
                                <div>
                                  <span className="text-slate-500">Monthly </span>
                                  <span className="font-mono font-bold tabular-nums text-forest-950">
                                    {monthly.display}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-medium text-slate-600">
                                  Weekly & Monthly Plans
                                </span>
                                <span className="font-semibold text-forest-950">
                                  Rate on Request
                                </span>
                              </div>
                            )}
                          </div>

                          <a
                            href="#booking"
                            onClick={(e) => {
                              if (!availMeta.bookable) {
                                e.preventDefault();
                                return;
                              }
                              onBookVehicle(vehicle.id);
                            }}
                            aria-disabled={!availMeta.bookable}
                            className={`mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                              availMeta.bookable
                                ? "btn-shimmer bg-forest-950 text-white shadow-sm hover:bg-brand-600"
                                : "cursor-not-allowed bg-slate-100 text-slate-400"
                            }`}
                          >
                            {availMeta.bookable ? (
                              <>
                                Select Electric Scooter
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                              </>
                            ) : (
                              availMeta.label
                            )}
                          </a>
                        </div>
                      </div>
                    </article>
                  </Tilt3D>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
