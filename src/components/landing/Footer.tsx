import React from "react";
import Link from "next/link";
import { ScottyLogo } from "@/components/ScottyLogo";
import { buildWhatsAppUrl, formatPublicContactValue } from "@/lib/format";
import type { SiteSettingsRecord } from "@/types/scotty";

export function Footer({ settings }: { settings: SiteSettingsRecord }) {
  const phoneInfo = formatPublicContactValue(
    settings.phoneDisplay,
    "+91 90340 45111"
  );
  const emailInfo = formatPublicContactValue(
    settings.businessEmail,
    "rocketrides315@gmail.com"
  );
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hi Rocket Rides! I want to rent an electric scooter."
  );

  return (
    <footer className="border-t border-slate-800 bg-forest-950 text-slate-300">
      <div className="site-container py-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <ScottyLogo variant="dark" showTagline size="md" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Dependable electric scooters on flexible weekly and monthly plans
              for delivery partners.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="#vehicles" className="transition hover:text-white">
                  Fleet
                </a>
              </li>
              <li>
                <a href="#plans" className="transition hover:text-white">
                  Rental Plans
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="transition hover:text-white">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#booking" className="transition hover:text-white">
                  Book a Ride
                </a>
              </li>
              <li>
                <a href="#leadership" className="transition hover:text-white">
                  Leadership
                </a>
              </li>
              <li>
                <a href="#app" className="transition hover:text-white">
                  Mobile App
                </a>
              </li>
              <li>
                <a href="#faq" className="transition hover:text-white">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Support & Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/terms" className="transition hover:text-white">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li className="pt-2 text-xs text-slate-400">
                Email:{" "}
                <a
                  href={`mailto:${emailInfo.display}`}
                  className="text-slate-200 hover:underline"
                >
                  {emailInfo.display}
                </a>
              </li>
              <li className="text-xs text-slate-400">
                Mobile:{" "}
                <a
                  href={`tel:${settings.phoneHref}`}
                  className="text-slate-200 hover:underline"
                >
                  {phoneInfo.display}
                </a>
              </li>
              <li className="text-xs text-slate-400">
                WhatsApp:{" "}
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-200 hover:underline"
                >
                  {phoneInfo.display}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Rocket Rides. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <a href="#booking" className="hover:text-white">
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
