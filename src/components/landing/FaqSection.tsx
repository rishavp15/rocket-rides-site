"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const FAQS = [
  {
    question: "How can I rent an electric scooter?",
    answer:
      "Choose an electric scooter from our fleet section, submit the booking form with your city and delivery platform, or message us on WhatsApp. Our team confirms availability and guides you through pickup.",
  },
  {
    question: "What documents are required?",
    answer:
      "You need a valid government photo ID (such as Aadhaar or PAN), address proof, an active delivery partner profile or onboarding confirmation, and a valid driving license for high-speed electric scooters.",
  },
  {
    question: "Can I rent on a weekly or monthly basis?",
    answer:
      "Yes. Both Weekly and Monthly plans are available to match your payout cycle, and you can renew or switch plans flexibly.",
  },
  {
    question: "Is a security deposit required?",
    answer:
      "A nominal refundable security deposit applies depending on the electric scooter model and rental plan. Exact deposit terms are confirmed transparently before handover.",
  },
  {
    question: "What happens if the vehicle needs servicing?",
    answer:
      "Routine preventive maintenance and wear-and-tear servicing are covered at our local hubs. If your ride needs attention during an active shift, reach out to support for prompt service or a priority swap.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section
      id="faq"
      className="border-t border-slate-200/70 bg-slate-50/70 py-16 sm:py-22"
    >
      <div className="site-container grid gap-10 lg:grid-cols-12">
        <ScrollReveal className="lg:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
            FAQ
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-forest-950">
            Common questions
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Everything riders ask before picking up a vehicle. Need specific
            help?{" "}
            <a
              href="tel:+919034045111"
              className="font-semibold text-forest-950 underline underline-offset-4 hover:text-brand-700"
            >
              +91 90340 45111
            </a>{" "}
            or{" "}
            <a
              href="mailto:rocketrides315@gmail.com"
              className="font-semibold text-forest-950 underline underline-offset-4 hover:text-brand-700"
            >
              rocketrides315@gmail.com
            </a>
            .
          </p>
        </ScrollReveal>

        <ScrollReveal delayMs={80} className="lg:col-span-8">
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-6 shadow-xs">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className="text-sm font-semibold text-forest-950 sm:text-base">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-300 ${
                        isOpen ? "rotate-180 text-forest-950" : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-5 pr-6 text-sm leading-relaxed text-slate-600">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
