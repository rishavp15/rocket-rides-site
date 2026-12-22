"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ClipboardCheck,
  FileCheck2,
  Rocket,
  Zap,
} from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const STEPS = [
  {
    number: "01",
    title: "Select your electric scooter",
    description:
      "Browse our electric scooter lineup based on your shift range and delivery cargo needs.",
    icon: Zap,
  },
  {
    number: "02",
    title: "Reserve online",
    description:
      "Submit your city, delivery platform, and start date in under a minute to receive a booking reference code.",
    icon: ClipboardCheck,
  },
  {
    number: "03",
    title: "Complete quick KYC",
    description:
      "Share your government ID, driving license (where applicable), and active delivery profile at pickup.",
    icon: FileCheck2,
  },
  {
    number: "04",
    title: "Start delivering",
    description:
      "Pick up your inspected vehicle and log into your delivery app with ongoing hub servicing included.",
    icon: Rocket,
  },
];

const STEP_DURATION_MS = 2800;

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    const rafId = requestAnimationFrame(update);
    mq.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(rafId);
      mq.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || paused || reducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, STEP_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [inView, paused, reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="overflow-hidden bg-white py-16 sm:py-24"
    >
      <div className="site-container">
        <ScrollReveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                How It Works
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
                From booking to road-ready in four steps
              </h2>
              <p className="mt-2.5 text-base text-slate-600">
                Clear verification and straightforward pickup designed to get
                delivery partners on the road without delays.
              </p>
            </div>

            {/* Interactive Step Pill Indicator */}
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600 lg:self-auto">
              <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
              <span>
                Step <span className="font-mono text-forest-950">0{activeStep + 1}</span> of{" "}
                <span className="font-mono">0{STEPS.length}</span>
              </span>
            </div>
          </div>
        </ScrollReveal>

        {/* Desktop 3D Sequential Progress Rail */}
        <div className="mt-12 hidden lg:block">
          <div className="relative grid grid-cols-4 items-center gap-6">
            {/* Background Track + Animated Active Conduit */}
            <div
              aria-hidden="true"
              className="absolute left-[calc(12.5%-0.5625rem)] right-[calc(12.5%-0.5625rem)] top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-slate-200"
            >
              <div
                className="bg-brand-gradient h-full rounded-full shadow-[0_0_16px_rgba(15,184,114,0.45)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  width: `${(activeStep / (STEPS.length - 1)) * 100}%`,
                }}
              />
            </div>

            {STEPS.map((step, idx) => {
              const isActive = idx === activeStep;
              const isPassed = idx < activeStep;
              return (
                <div key={step.number} className="relative z-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    onMouseEnter={() => {
                      setPaused(true);
                      setActiveStep(idx);
                    }}
                    onMouseLeave={() => setPaused(false)}
                    aria-label={`View Step ${step.number}: ${step.title}`}
                    className={`relative flex h-10 w-10 items-center justify-center rounded-full font-mono text-xs font-bold transition-all duration-500 ${
                      isActive
                        ? "scale-115 bg-forest-950 text-white shadow-[0_8px_24px_rgba(15,184,114,0.4)] ring-4 ring-brand-400/25"
                        : isPassed
                        ? "bg-brand-600 text-white shadow-sm"
                        : "border border-slate-300 bg-white text-slate-500 hover:border-brand-500 hover:text-forest-950"
                    }`}
                  >
                    {isActive && !reducedMotion && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 animate-ping rounded-full bg-brand-400/40"
                      />
                    )}
                    <span className="relative z-10">
                      {isPassed ? <Check className="h-4 w-4" /> : step.number}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3D Perspective Step Cards */}
        <div
          className="perspective-1200 mt-10 grid gap-6 sm:grid-cols-2 lg:mt-8 lg:grid-cols-4"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = idx === activeStep;
            const isPassed = idx < activeStep;

            const cardTransform = reducedMotion
              ? undefined
              : isActive
              ? "perspective(1200px) translate3d(0, -10px, 28px) rotateY(0deg) scale3d(1.025, 1.025, 1)"
              : isPassed
              ? "perspective(1200px) translate3d(0, 0px, 0px) rotateY(3deg) scale3d(0.99, 0.99, 1)"
              : "perspective(1200px) translate3d(0, 4px, -10px) rotateY(-4deg) scale3d(0.98, 0.98, 1)";

            return (
              <div
                key={step.number}
                onClick={() => setActiveStep(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveStep(idx);
                  }
                }}
                aria-current={isActive ? "step" : undefined}
                style={{ transform: cardTransform }}
                className={`preserve-3d group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border p-6 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                  isActive
                    ? "z-20 border-brand-400/50 bg-[#071524] text-white shadow-[0_28px_60px_-15px_rgba(7,25,41,0.48),0_0_28px_-6px_rgba(15,184,114,0.32)]"
                    : isPassed
                    ? "z-10 border-brand-200/80 bg-brand-50/35 text-forest-950 shadow-xs hover:border-brand-300"
                    : "z-0 border-slate-200/90 bg-white text-forest-950 opacity-85 shadow-[0_8px_24px_-12px_rgba(7,25,41,0.08)] hover:border-slate-300 hover:opacity-100"
                }`}
              >
                {/* Top Luminous Accent Edge on Active Card */}
                {isActive && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400 to-transparent"
                  />
                )}

                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-500 ${
                        isActive
                          ? "bg-brand-gradient text-white shadow-lg shadow-brand-500/30 [transform:translateZ(18px)_scale(1.08)]"
                          : isPassed
                          ? "bg-brand-100 text-brand-700"
                          : "bg-slate-100 text-slate-500 group-hover:bg-slate-200/70"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <span
                      className={`font-mono text-xs font-bold tracking-wider ${
                        isActive
                          ? "text-brand-300"
                          : isPassed
                          ? "text-brand-700"
                          : "text-slate-400"
                      }`}
                    >
                      STEP {step.number}
                    </span>
                  </div>

                  <h3
                    className={`mt-5 text-base font-bold transition-colors duration-300 ${
                      isActive ? "text-white" : "text-forest-950"
                    }`}
                  >
                    {step.title}
                  </h3>

                  <p
                    className={`mt-2 text-sm leading-relaxed transition-colors duration-300 ${
                      isActive ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {step.description}
                  </p>
                </div>

                {/* Bottom Step Transition Cue & Animated Timer Bar */}
                <div className="mt-6 pt-3">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span
                      className={
                        isActive
                          ? "text-brand-300"
                          : isPassed
                          ? "text-brand-700"
                          : "text-slate-400"
                      }
                    >
                      {isActive
                        ? idx < STEPS.length - 1
                          ? `Next: Step 0${idx + 2}`
                          : "Ready to ride"
                        : isPassed
                        ? "Completed"
                        : "Up next"}
                    </span>

                    {isActive && idx < STEPS.length - 1 && (
                      <ArrowRight className="h-3.5 w-3.5 text-brand-300 transition-transform duration-300 group-hover:translate-x-1" />
                    )}
                  </div>

                  <div
                    className={`mt-2.5 h-1 w-full overflow-hidden rounded-full ${
                      isActive ? "bg-white/10" : "bg-slate-100"
                    }`}
                  >
                    {isActive ? (
                      <div
                        key={`progress-${activeStep}-${paused ? "paused" : "run"}`}
                        className={`bg-brand-gradient h-full w-full ${
                          !paused && inView && !reducedMotion
                            ? "animate-step-progress"
                            : ""
                        }`}
                      />
                    ) : isPassed ? (
                      <div className="h-full w-full bg-brand-500/70" />
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
