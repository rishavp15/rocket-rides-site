"use client";

import React from "react";
import { User } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Tilt3D } from "@/components/ui/Tilt3D";

interface LeaderProfile {
  name: string;
  role: string;
  isFounderTier: boolean;
}

const LEADERSHIP_TEAM: LeaderProfile[] = [
  {
    name: "Vijay Jangra",
    role: "Founder",
    isFounderTier: true,
  },
  {
    name: "Nitin Garg",
    role: "Co-Founder",
    isFounderTier: true,
  },
  {
    name: "Sachin Girdhar",
    role: "Director",
    isFounderTier: false,
  },
  {
    name: "Abhishek Gupta",
    role: "Director",
    isFounderTier: false,
  },
];

export function LeadershipSection() {
  return (
    <section id="leadership" className="bg-white py-16 sm:py-22">
      <div className="site-container">
        <ScrollReveal>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
              Leadership
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
              The team behind Rocket Rides
            </h2>
            <p className="mt-2.5 text-base text-slate-600">
              Driven by leaders committed to accessible electric mobility for
              every delivery partner.
            </p>
          </div>
        </ScrollReveal>

        <div className="perspective-1200 mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {LEADERSHIP_TEAM.map((member, idx) => (
            <ScrollReveal
              key={member.name}
              delayMs={idx * 80}
              className="h-full"
            >
              <Tilt3D
                maxTilt={5.5}
                glareOpacity={0.12}
                scaleOnHover={1.02}
                className="h-full rounded-2xl"
              >
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_32px_-12px_rgba(7,25,41,0.1)] transition duration-300 hover:border-slate-300 hover:shadow-[0_24px_48px_-14px_rgba(7,25,41,0.18)]">
                  {/* Top Obsidian 3D Profile Stage */}
                  <div className="relative flex h-44 items-center justify-center overflow-hidden bg-[#071524]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-brand-500/20 blur-2xl"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-aqua-500/15 blur-2xl"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/60 to-transparent"
                    />

                    <div
                      className="relative h-28 w-28 rounded-full bg-brand-gradient p-[2.5px] shadow-[0_18px_40px_-8px_rgba(15,184,114,0.45)] transition-transform duration-500 group-hover:scale-105"
                      style={{ transform: "translateZ(26px)" }}
                    >
                      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#091827]">
                        <User
                          className="h-12 w-12 text-brand-300/80"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                          member.isFounderTier
                            ? "bg-brand-50 text-brand-700 ring-1 ring-brand-200"
                            : "bg-slate-100 text-slate-700 ring-1 ring-slate-200"
                        }`}
                      >
                        {member.role}
                      </span>

                      <h3 className="mt-4 text-xl font-bold tracking-tight text-forest-950">
                        {member.name}
                      </h3>
                    </div>

                    <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
                      Rocket Rides · {member.role}
                    </p>
                  </div>
                </article>
              </Tilt3D>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
