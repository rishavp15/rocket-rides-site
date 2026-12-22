import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ScottyLogo } from "@/components/ScottyLogo";

export const metadata = {
  title: "Privacy Policy | Rocket Rides",
  description: "How Rocket Rides collects, secures, and uses booking details.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-surface-mint text-forest-950">
      <header className="border-b border-emerald-100 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link href="/">
            <ScottyLogo variant="light" size="sm" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-brand-50 px-4 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm sm:p-12">
          <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">
            Data Protection
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-forest-950">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Rocket Rides commitment to protecting delivery partner privacy.
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-extrabold text-forest-950">
                1. Information We Collect
              </h2>
              <p className="mt-2">
                When you submit a rental booking request, we collect your full
                name, mobile number, city, preferred vehicle, rental plan
                duration, delivery platform, and preferred start date solely to
                process your vehicle reservation and onboarding.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-forest-950">
                2. How We Use & Protect Data
              </h2>
              <p className="mt-2">
                Customer booking information is restricted to authorized Rocket
                Rides staff for reservation confirmation, KYC
                verification, and support. We never sell or publicly expose
                customer contact information.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-forest-950">
                3. Data Requests & Contact
              </h2>
              <p className="mt-2">
                You may request updates or deletion of your booking record at
                any time by contacting our support desk via the details listed
                on the Contact Us section.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
