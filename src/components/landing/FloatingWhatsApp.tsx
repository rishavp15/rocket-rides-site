import React from "react";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/format";
import type { SiteSettingsRecord } from "@/types/scotty";

export function FloatingWhatsApp({ settings }: { settings: SiteSettingsRecord }) {
  const url = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hi Rocket Rides! I want to rent a delivery vehicle. Please help me get started."
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Rocket Rides on WhatsApp"
      className="btn-shimmer fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-forest-950 px-4 py-3 text-xs font-semibold text-white shadow-[0_14px_34px_-8px_rgba(7,25,41,0.5)] backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:bg-brand-600 sm:text-sm"
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-400" />
      </span>
      <MessageCircle className="h-4 w-4 text-brand-300" />
      <span className="hidden sm:inline">WhatsApp Support</span>
    </a>
  );
}
