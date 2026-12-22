"use client";

import React from "react";
import { ArrowRight, Check, Headphones, ShieldCheck, Wrench, Zap } from "lucide-react";
import {
  formatCurrencyAmount,
  formatPublicContactValue,
  safeParseStringArray,
  type RentalDuration,
} from "@/lib/format";
import type { RentalPlanRecord, SiteSettingsRecord } from "@/types/scotty";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Tilt3D } from "@/components/ui/Tilt3D";

interface RentalPlansProps {
  plans: RentalPlanRecord[];
  settings: SiteSettingsRecord;
  onSelectPlan: (duration: RentalDuration) => void;
}

const PLAN_BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Zero vehicle loan",
    detail: "No down payment or long-term EMI commitment.",
  },
  {
    icon: Wrench,
    title: "Routine servicing",
    detail: "Preventive maintenance managed at our service hubs.",
  },
  {
    icon: Zap,
    title: "Zero daily fuel cost",
    detail: "Save on daily petrol with long-range electric scooters.",
  },
  {
    icon: Headphones,
    title: "Priority rider support",
    detail: "Direct WhatsApp and phone assistance during shifts.",
  },
];

export function RentalPlans({ plans, settings, onSelectPlan }: RentalPlansProps) {
  return (
    <section
      id="plans"
      className="border-y border-slate-200/70 bg-slate-50/80 py-16 sm:py-22"
    >
      <div className="site-container">
        <ScrollReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
              Rental Plans
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
              Simple billing matched to your payout cycle
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Choose weekly flexibility or monthly savings. Upgrade or extend
              your rental anytime without hidden charges.
            </p>
          </div>
        </ScrollReveal>

        <div className="perspective-1200 mt-12 grid gap-6 md:grid-cols-2 lg:gap-8">
          {plans.map((plan, idx) => {
            const features = safeParseStringArray(plan.features);
            const priceFormatted = formatCurrencyAmount(
              plan.price,
              settings.currencySymbol,
              plan.pricePlaceholder
            );
            const depositFormatted = formatPublicContactValue(
              plan.depositLabel,
              "Refundable Security Deposit"
            );
            const isPopular = plan.isPopular;

            return (
              <ScrollReveal key={plan.id} delayMs={idx * 100} className="h-full">
                <Tilt3D
                  maxTilt={4.5}
                  glareOpacity={isPopular ? 0.14 : 0.08}
                  scaleOnHover={1.015}
                  className="h-full rounded-2xl"
                >
                  <div
                    className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-7 transition duration-300 ${
                      isPopular
                        ? "border border-brand-400/35 bg-[#071524] text-white shadow-[0_24px_60px_-15px_rgba(7,25,41,0.45)]"
                        : "border border-slate-200 bg-white text-forest-950 shadow-[0_12px_32px_-12px_rgba(7,25,41,0.08)]"
                    }`}
                  >
                    {isPopular && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/80 to-transparent"
                      />
                    )}

                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-xl font-bold">{plan.name}</h3>
                        {isPopular && (
                          <span className="rounded-full border border-brand-400/30 bg-brand-400/15 px-3 py-1 text-xs font-semibold text-brand-300">
                            Most Popular
                          </span>
                        )}
                      </div>

                      <p
                        className={`mt-2 text-sm ${
                          isPopular ? "text-slate-300" : "text-slate-600"
                        }`}
                      >
                        {plan.subtitle}
                      </p>

                      <div
                        className={`mt-6 rounded-xl border p-4 ${
                          isPopular
                            ? "border-white/10 bg-white/5"
                            : "border-slate-100 bg-slate-50"
                        }`}
                      >
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-mono text-2xl font-bold tabular-nums">
                            {priceFormatted.display}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              isPopular ? "text-slate-400" : "text-slate-500"
                            }`}
                          >
                            / {plan.billingCycle}
                          </span>
                        </div>
                        <p
                          className={`mt-1.5 text-xs ${
                            isPopular ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          {depositFormatted.display}
                        </p>
                      </div>

                      <ul className="mt-6 space-y-3">
                        {features.map((feat) => (
                          <li
                            key={feat}
                            className={`flex items-start gap-2.5 text-sm ${
                              isPopular ? "text-slate-200" : "text-slate-700"
                            }`}
                          >
                            <Check
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                isPopular ? "text-brand-400" : "text-brand-600"
                              }`}
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <a
                      href="#booking"
                      onClick={() => onSelectPlan(plan.code)}
                      className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                        isPopular
                          ? "btn-shimmer bg-brand-gradient text-white shadow-lg shadow-brand-500/20 hover:opacity-95"
                          : "border border-slate-300 bg-white text-forest-950 hover:bg-slate-50"
                      }`}
                    >
                      Choose {plan.name}
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </Tilt3D>
              </ScrollReveal>
            );
          })}
        </div>

        <div className="mt-12 grid gap-4 border-t border-slate-200 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {PLAN_BENEFITS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ScrollReveal key={item.title} delayMs={idx * 60}>
                <div className="flex items-start gap-3 rounded-xl p-2 transition hover:bg-white/80">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-brand-600 shadow-xs ring-1 ring-slate-200">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-forest-950">
                      {item.title}
                    </h4>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {item.detail}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
