"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, Search, X } from "lucide-react";
import { ScottyLogo } from "@/components/ScottyLogo";
import type { SiteSettingsRecord } from "@/types/scotty";

interface NavbarProps {
  settings?: SiteSettingsRecord;
  onRentClick?: () => void;
  onOpenTrackModal?: () => void;
}

const NAV_LINKS = [
  { label: "Fleet", href: "#vehicles" },
  { label: "Plans", href: "#plans" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "FAQ", href: "#faq" },
];

export function Navbar({ onRentClick, onOpenTrackModal }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? "border-slate-200/80 bg-white/90 text-forest-950 shadow-xs backdrop-blur-xl"
          : "border-transparent bg-transparent text-white"
      }`}
    >
      <div className="site-container flex h-16 items-center justify-between">
        <Link href="/" className="shrink-0 focus:outline-none">
          <ScottyLogo variant={scrolled ? "light" : "dark"} size="sm" />
        </Link>

        <nav
          className="hidden items-center gap-8 md:flex"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors ${
                scrolled
                  ? "text-slate-600 hover:text-forest-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => onOpenTrackModal?.()}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
              scrolled
                ? "text-slate-600 hover:bg-slate-100 hover:text-forest-950"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Search className="h-4 w-4 opacity-75" />
            Track Booking
          </button>

          <a
            href="#booking"
            onClick={() => onRentClick?.()}
            className={`btn-shimmer inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              scrolled
                ? "bg-forest-950 text-white hover:bg-forest-800"
                : "bg-brand-gradient text-white shadow-md shadow-brand-500/20 hover:opacity-95"
            }`}
          >
            Book a Ride
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`inline-flex items-center justify-center rounded-lg border p-2 transition md:hidden ${
            scrolled
              ? "border-slate-200 bg-white text-forest-950 hover:bg-slate-50"
              : "border-white/15 bg-white/5 text-white hover:bg-white/10"
          }`}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          className={`border-t px-4 py-4 md:hidden ${
            scrolled
              ? "border-slate-200 bg-white text-forest-950"
              : "border-white/10 bg-[#06111c] text-white"
          }`}
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  scrolled
                    ? "text-slate-700 hover:bg-slate-50 hover:text-forest-950"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div
            className={`mt-3 flex flex-col gap-2 border-t pt-3 ${
              scrolled ? "border-slate-100" : "border-white/10"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenTrackModal?.();
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold ${
                scrolled
                  ? "border-slate-200 bg-white text-forest-950"
                  : "border-white/15 bg-white/5 text-white"
              }`}
            >
              <Search className="h-4 w-4 opacity-75" />
              Track Booking
            </button>
            <a
              href="#booking"
              onClick={() => {
                setMobileOpen(false);
                onRentClick?.();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white"
            >
              Book a Ride
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
