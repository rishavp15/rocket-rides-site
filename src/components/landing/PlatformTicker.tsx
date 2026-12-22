import React from "react";
import { MapPin, Package, Zap } from "lucide-react";

interface PlatformBadge {
  name: string;
  renderContent: () => React.ReactNode;
  pillClass: string;
}

const PLATFORMS: PlatformBadge[] = [
  {
    name: "Flipkart",
    pillClass:
      "bg-[#2874F0] text-white shadow-[0_8px_22px_-6px_rgba(40,116,240,0.48)]",
    renderContent: () => (
      <>
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#FFE500] text-xs font-black italic text-[#2874F0]">
          f
        </span>
        <span className="text-sm font-bold tracking-tight">Flipkart</span>
      </>
    ),
  },
  {
    name: "bigbasket",
    pillClass:
      "border border-[#84C225]/60 bg-white text-[#1f2937] shadow-[0_8px_22px_-6px_rgba(132,194,37,0.35)]",
    renderContent: () => (
      <>
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#689F38] text-[11px] font-black tracking-tighter text-white">
          bb
        </span>
        <span className="text-sm font-bold tracking-tight text-slate-800">
          bigbasket
        </span>
      </>
    ),
  },
  {
    name: "Porter",
    pillClass:
      "bg-[#0C1B4D] text-white shadow-[0_8px_22px_-6px_rgba(12,27,77,0.48)]",
    renderContent: () => (
      <>
        <Package className="h-4 w-4 text-amber-300" />
        <span className="text-sm font-extrabold uppercase tracking-wider">
          PORTER
        </span>
      </>
    ),
  },
  {
    name: "Dunzo",
    pillClass:
      "bg-[#00A862] text-white shadow-[0_8px_22px_-6px_rgba(0,168,98,0.45)]",
    renderContent: () => (
      <>
        <Zap className="h-4 w-4 fill-orange-400 text-orange-400" />
        <span className="text-sm font-extrabold tracking-tight">dunzo</span>
      </>
    ),
  },
  {
    name: "Blinkit",
    pillClass:
      "bg-[#F8CB46] text-[#111827] shadow-[0_8px_22px_-6px_rgba(248,203,70,0.52)]",
    renderContent: () => (
      <>
        <span className="text-sm font-black tracking-tight text-slate-950">
          blink<span className="text-[#15803d]">it</span>
        </span>
        <span className="text-[11px] font-semibold text-slate-900">
          10 min delivery
        </span>
      </>
    ),
  },
  {
    name: "Instamart",
    pillClass:
      "bg-[#0052FF] text-white shadow-[0_8px_22px_-6px_rgba(0,82,255,0.48)]",
    renderContent: () => (
      <>
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#FC8019] text-white">
          <MapPin className="h-3.5 w-3.5 fill-white" />
        </span>
        <span className="text-sm font-bold tracking-tight">instamart</span>
      </>
    ),
  },
  {
    name: "Zomato",
    pillClass:
      "bg-[#E23744] text-white shadow-[0_8px_22px_-6px_rgba(226,55,68,0.48)]",
    renderContent: () => (
      <span className="px-1 text-base font-black italic tracking-tight">
        zomato
      </span>
    ),
  },
  {
    name: "Swiggy",
    pillClass:
      "bg-[#FC8019] text-white shadow-[0_8px_22px_-6px_rgba(252,128,25,0.48)]",
    renderContent: () => (
      <>
        <MapPin className="h-4 w-4 fill-white text-white" />
        <span className="text-sm font-extrabold uppercase tracking-wide">
          SWIGGY
        </span>
      </>
    ),
  },
  {
    name: "Zepto",
    pillClass:
      "bg-[#2D0A4E] text-white shadow-[0_8px_22px_-6px_rgba(45,10,78,0.5)]",
    renderContent: () => (
      <>
        <Zap className="h-4 w-4 fill-[#FF5A5F] text-[#FF5A5F]" />
        <span className="text-sm font-extrabold tracking-tight">zepto</span>
        <span className="text-[11px] font-bold text-[#FF4F87]">10m</span>
      </>
    ),
  },
  {
    name: "Amazon",
    pillClass:
      "bg-[#131921] text-white shadow-[0_8px_22px_-6px_rgba(19,25,33,0.48)]",
    renderContent: () => (
      <>
        <span className="text-sm font-extrabold tracking-tight">amazon</span>
        <span className="text-sm font-black text-[#FF9900]">↗</span>
      </>
    ),
  },
];

export function PlatformTicker() {
  const trackItems = [...PLATFORMS, ...PLATFORMS];

  return (
    <section
      aria-label="Supported delivery platforms"
      className="overflow-hidden border-b border-slate-200/70 bg-white pt-2 pb-8"
    >
      <div className="site-container mb-5 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
          Trusted EV Fleet for Delivery Partners & Gig Workers
        </p>
      </div>

      <div className="marquee-mask relative overflow-hidden py-2">
        <div className="animate-marquee-ltr items-center">
          {trackItems.map((platform, idx) => (
            <div
              key={`${platform.name}-${idx}`}
              className="shrink-0 pr-4 sm:pr-5"
            >
              <div
                className={`inline-flex h-12 items-center gap-2.5 rounded-full px-5 transition-transform duration-300 hover:-translate-y-0.5 ${platform.pillClass}`}
              >
                {platform.renderContent()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
