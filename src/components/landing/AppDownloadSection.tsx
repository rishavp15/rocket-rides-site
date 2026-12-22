"use client";

import React from "react";
import Image from "next/image";
import { BatteryCharging, CheckCircle2, ShieldCheck, Smartphone } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Tilt3D } from "@/components/ui/Tilt3D";

function GooglePlayIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <path
        d="M3.609 1.814L13.792 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.335V3.149c0-.517.224-.998.609-1.335z"
        fill="#00D2FF"
      />
      <path
        d="M17.204 8.588L13.792 12l3.412 3.412 3.854-2.196c.83-.473.83-1.959 0-2.432l-3.854-2.196z"
        fill="#FFD500"
      />
      <path
        d="M13.792 12L3.61 22.186c.357.305.847.416 1.334.138l12.26-6.986L13.792 12z"
        fill="#FF3A44"
      />
      <path
        d="M13.792 12l3.412-3.412L4.944 1.676c-.487-.278-.977-.167-1.334.138L13.792 12z"
        fill="#00F076"
      />
    </svg>
  );
}

function AppleLogoIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

export function AppDownloadSection() {
  return (
    <section id="app" className="bg-white pb-16 pt-4 sm:pb-24">
      <div className="site-container">
        <ScrollReveal>
          <div className="bg-obsidian-studio relative overflow-hidden rounded-3xl border border-white/10 p-8 text-white shadow-[0_32px_80px_-20px_rgba(7,25,41,0.45)] sm:p-12 lg:p-14">
            {/* Ambient Spotlights */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-500/20 blur-[110px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-aqua-500/15 blur-[100px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/70 to-transparent"
            />

            <div className="relative z-10 grid items-center gap-12 lg:grid-cols-12">
              {/* Left Copy & Store Badges */}
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-brand-300 backdrop-blur-md">
                  <Smartphone className="h-3.5 w-3.5 text-brand-400" />
                  Rocket Rides Rider App
                </div>

                <h2 className="mt-5 text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
                  Download our app and manage your{" "}
                  <span className="text-brand-gradient">
                    scooter on the go.
                  </span>
                </h2>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
                  Book electric scooters in seconds, view weekly or monthly
                  plan renewals, track booking status, and access priority hub
                  support right from your phone.
                </p>

                {/* Store Badges Row */}
                <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                  {/* Google Play Store Button */}
                  <a
                    href="https://play.google.com/store/apps"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Download Rocket Rides app on Google Play"
                    className="btn-shimmer group relative inline-flex items-center gap-3.5 rounded-2xl border border-white/20 bg-white px-5 py-3.5 text-forest-950 shadow-[0_16px_38px_-10px_rgba(15,184,114,0.45)] transition duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-[0_22px_44px_-10px_rgba(15,184,114,0.6)]"
                  >
                    <GooglePlayIcon className="h-8 w-8 shrink-0 transition-transform duration-300 group-hover:scale-105" />
                    <div className="text-left leading-tight">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Get it on
                      </span>
                      <span className="block text-base font-extrabold tracking-tight text-forest-950">
                        Google Play
                      </span>
                    </div>
                  </a>

                  {/* Apple App Store — Coming Soon */}
                  <div
                    aria-label="Apple App Store coming soon"
                    className="relative inline-flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/5 px-5 py-3.5 text-white backdrop-blur-md"
                  >
                    <div className="flex items-center gap-3.5 opacity-85">
                      <AppleLogoIcon className="h-8 w-8 shrink-0 text-white" />
                      <div className="text-left leading-tight">
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Download on the
                        </span>
                        <span className="block text-base font-bold tracking-tight text-white">
                          App Store
                        </span>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/35 bg-brand-400/15 px-3 py-1 text-[11px] font-bold tracking-wide text-brand-300">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400" />
                      Coming Soon
                    </span>
                  </div>
                </div>

                {/* Quick App Highlights */}
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-white/10 pt-6 text-xs font-medium text-slate-300">
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-400" />
                    Instant Booking Updates
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-aqua-400" />
                    Easy Plan Renewals
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-400" />
                    1-Tap Servicing Support
                  </span>
                </div>
              </div>

              {/* Right 3D Floating Phone Preview */}
              <div className="perspective-1200 flex justify-center lg:col-span-5 lg:justify-end">
                <Tilt3D
                  maxTilt={8}
                  glareOpacity={0.14}
                  scaleOnHover={1.02}
                  baseRotateX={4}
                  baseRotateY={-10}
                  className="relative w-full max-w-[290px]"
                >
                  {/* Titanium Phone Frame */}
                  <div className="relative overflow-hidden rounded-[2.4rem] border-[6px] border-slate-700/80 bg-[#050d16] p-3.5 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.85)] ring-1 ring-white/15">
                    {/* Top Speaker / Dynamic Notch */}
                    <div className="mx-auto mb-3 h-4 w-24 rounded-full bg-black/90 ring-1 ring-white/10" />

                    {/* App Screen Header */}
                    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white p-0.5">
                          <Image
                            src="/images/brand/rocket-rides-mark.png"
                            alt=""
                            width={32}
                            height={24}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <span className="text-xs font-bold text-white">
                          Rocket Rides
                        </span>
                      </div>
                      <span className="rounded-full bg-brand-400/20 px-2 py-0.5 text-[10px] font-bold text-brand-300">
                        Active
                      </span>
                    </div>

                    {/* Featured Scooter Mini Card Inside Phone */}
                    <div className="mt-3 overflow-hidden rounded-2xl border border-white/10 bg-[#091827]">
                      <div className="relative aspect-[16/10] w-full">
                        <Image
                          src="/images/vehicles/electric-scooter-volt.jpg"
                          alt="Rocket Volt E1 in Rocket Rides app"
                          fill
                          sizes="260px"
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#091827] via-transparent to-transparent" />
                      </div>
                      <div className="p-3.5">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-300">
                          Ready for Dispatch
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-white">
                          Rocket Volt E1
                        </p>
                        <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-slate-300">
                          <span className="inline-flex items-center gap-1">
                            <BatteryCharging className="h-3.5 w-3.5 text-aqua-400" />
                            110 km
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <ShieldCheck className="h-3.5 w-3.5 text-brand-400" />
                            Serviced
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom App CTA Pill */}
                    <div className="bg-brand-gradient mt-3 rounded-xl py-2.5 text-center text-xs font-bold text-white shadow-md">
                      Book Electric Scooter
                    </div>
                  </div>

                  {/* Floating 3D Android Play Badge */}
                  <div
                    className="animate-float-3d pointer-events-none absolute -left-6 bottom-12 hidden items-center gap-2 rounded-2xl border border-white/20 bg-[#0b1b2b]/90 px-3.5 py-2.5 shadow-xl backdrop-blur-md sm:flex"
                    style={{ transform: "translateZ(34px)" }}
                  >
                    <GooglePlayIcon className="h-5 w-5" />
                    <div className="leading-tight">
                      <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                        Android
                      </p>
                      <p className="text-xs font-bold text-white">
                        Play Store
                      </p>
                    </div>
                  </div>
                </Tilt3D>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
