import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ScottyLogo } from "@/components/ScottyLogo";

export const metadata = {
  title: "Terms & Conditions | Rocket Rides",
  description: "Rental terms and partner guidelines for Rocket Rides delivery vehicles.",
};

export default function TermsPage() {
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
            Legal Information
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-forest-950">
            Terms & Conditions
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Standard rental framework for Rocket Rides delivery partners.
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-extrabold text-forest-950">
                1. Eligibility & Verification
              </h2>
              <p className="mt-2">
                Renters must be at least 18 years old and provide valid KYC
                documents (government ID, address proof, and a valid driving
                license where required by local motor vehicle regulations) prior
                to vehicle handover.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-forest-950">
                2. Rental Plans & Security Deposit
              </h2>
              <p className="mt-2">
                Vehicles are offered on Weekly and Monthly plans as
                published on the platform by Rocket Rides. Applicable
                refundable security deposits and payment schedules are confirmed
                prior to dispatch.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-forest-950">
                3. Authorized Use & Safety
              </h2>
              <p className="mt-2">
                Rental vehicles are designated for legitimate delivery, courier,
                and personal commuting use by the verified renter only. Sub-leasing
                or unauthorized commercial transfer is prohibited. Riders must
                always wear a certified helmet and follow traffic laws.
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-forest-950">
                4. Maintenance & Servicing
              </h2>
              <p className="mt-2">
                Routine servicing is managed with Rocket Rides hubs. Riders must
                report mechanical issues, battery alerts, or incidents promptly
                to avoid preventable damage and ensure safe operation.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
