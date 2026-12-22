"use client";

import React, { useState } from "react";
import { Loader2, Search, ShieldCheck, X } from "lucide-react";
import {
  BOOKING_STATUS_META,
  DURATION_META,
  type BookingStatus,
  type RentalDuration,
} from "@/lib/format";

interface TrackedBooking {
  referenceCode: string;
  firstName: string;
  city: string;
  vehicleName: string;
  rentalDuration: RentalDuration;
  deliveryPlatform: string;
  preferredStartDate: string;
  status: BookingStatus;
}

export function TrackBookingModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [refCode, setRefCode] = useState("");
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedBooking | null>(null);

  if (!open) return null;

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const params = new URLSearchParams({
        ref: refCode.trim(),
        mobile: mobile.trim(),
      });
      const res = await fetch(`/api/bookings/track?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to locate booking");
        return;
      }
      setResult(data.booking);
    } catch {
      setErrorMsg("Network error checking booking status.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Track your booking status"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-forest-950 shadow-2xl sm:p-7">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-brand-600" />
            <h3 className="text-base font-bold text-forest-950">
              Track Your Booking
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-forest-950"
            aria-label="Close booking tracker"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-600">
          Enter your booking reference code (e.g.,{" "}
          <span className="font-mono font-semibold">SR-2612-XXXX</span>) and
          registered mobile number.
        </p>

        <form onSubmit={handleLookup} className="mt-4 space-y-3.5">
          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Booking Reference Code
            </label>
            <input
              type="text"
              required
              value={refCode}
              onChange={(e) => setRefCode(e.target.value)}
              placeholder="SR-2612-XXXX"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm uppercase focus:border-forest-950 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Mobile Number
            </label>
            <input
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-forest-950 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-forest-800 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking Status...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Check Status
              </>
            )}
          </button>
        </form>

        {result && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-brand-700">
                {result.referenceCode}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  BOOKING_STATUS_META[result.status]?.badgeClass ?? ""
                }`}
              >
                {BOOKING_STATUS_META[result.status]?.label ?? result.status}
              </span>
            </div>
            <dl className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Rider</dt>
                <dd className="font-semibold text-forest-950">
                  {result.firstName}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Vehicle</dt>
                <dd className="font-semibold text-forest-950">
                  {result.vehicleName}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Plan</dt>
                <dd className="font-semibold text-forest-950">
                  {DURATION_META[result.rentalDuration]?.label ??
                    result.rentalDuration}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">City & Start Date</dt>
                <dd className="font-semibold text-forest-950">
                  {result.city} · {result.preferredStartDate}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
