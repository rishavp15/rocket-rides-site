"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  User,
} from "lucide-react";
import {
  AVAILABILITY_META,
  DELIVERY_PLATFORMS,
  DURATION_META,
  buildWhatsAppUrl,
  type RentalDuration,
} from "@/lib/format";
import type { SiteSettingsRecord, VehicleRecord } from "@/types/scotty";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Tilt3D } from "@/components/ui/Tilt3D";

interface BookingSectionProps {
  vehicles: VehicleRecord[];
  settings: SiteSettingsRecord;
  selectedVehicleId: string;
  selectedDuration: RentalDuration;
  selectedPlatform: string;
  onVehicleChange: (id: string) => void;
  onDurationChange: (duration: RentalDuration) => void;
  onPlatformChange: (platform: string) => void;
  onOpenTrackModal?: () => void;
}

interface SubmittedBooking {
  referenceCode: string;
  fullName: string;
  city: string;
  vehicleName: string;
  rentalDuration: RentalDuration;
  deliveryPlatform: string;
  preferredStartDate: string;
}

function getLocalIsoDate(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function BookingSection({
  vehicles,
  settings,
  selectedVehicleId,
  selectedDuration,
  selectedPlatform,
  onVehicleChange,
  onDurationChange,
  onPlatformChange,
  onOpenTrackModal,
}: BookingSectionProps) {
  const [todayDate] = useState<string>(() => getLocalIsoDate());
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [city, setCity] = useState("");
  const [preferredStartDate, setPreferredStartDate] = useState<string>(() =>
    getLocalIsoDate()
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<SubmittedBooking | null>(null);

  const bookableVehicles = vehicles.filter((v) => {
    const meta = AVAILABILITY_META[v.availability];
    return v.category === "ELECTRIC_SCOOTER" && meta?.bookable;
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          mobileNumber,
          city,
          vehicleId: selectedVehicleId,
          rentalDuration: selectedDuration,
          deliveryPlatform: selectedPlatform,
          preferredStartDate,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || "Please review your details and try again.");
        return;
      }

      setConfirmed(data.booking);
    } catch {
      setErrorMsg("Network error submitting booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setConfirmed(null);
    setFullName("");
    setMobileNumber("");
    setCity("");
    setErrorMsg(null);
  }

  return (
    <section
      id="booking"
      className="border-y border-slate-200/70 bg-slate-50/70 py-16 sm:py-20"
    >
      <div className="site-container">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          {/* Left Column: Heading & Free-Floating 3D Angled Logo */}
          <ScrollReveal
            id="contact"
            className="flex flex-col justify-between gap-8 lg:col-span-5"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                Reserve Your Ride
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
                Book your electric scooter in under a minute
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Submit your city, preferred model, and start date. Our team
                confirms availability and guides you through quick KYC pickup.
              </p>
            </div>

            <div className="perspective-1200 flex flex-1 items-center justify-center py-4">
              <Tilt3D
                maxTilt={8}
                glareOpacity={0}
                scaleOnHover={1.03}
                baseRotateX={3}
                baseRotateY={10}
                className="relative flex w-full max-w-[360px] items-center justify-center sm:max-w-[400px]"
              >
                {/* Soft radial ambient glow behind logo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-full bg-brand-400/10 blur-3xl"
                />

                <div
                  className="animate-float-3d relative w-full"
                  style={{ transform: "translateZ(36px)" }}
                >
                  <Image
                    src="/images/brand/rocket-rides-logo.png"
                    alt="Rocket Rides — Electric Scooty Rental"
                    width={646}
                    height={535}
                    className="h-auto w-full object-contain drop-shadow-[0_24px_38px_rgba(7,25,41,0.16)]"
                  />
                </div>
              </Tilt3D>
            </div>
          </ScrollReveal>

          {/* Right Column: Booking Form */}
          <ScrollReveal delayMs={100} className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_24px_60px_-20px_rgba(7,25,41,0.14)] sm:p-8">
              {confirmed ? (
                <div className="py-4 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-brand-700">
                    Booking Request Received
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-forest-950">
                    Thank you, {confirmed.fullName}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Keep your booking reference code below to track dispatch
                    status anytime.
                  </p>

                  <div className="mx-auto mt-6 max-w-md rounded-xl border border-slate-200 bg-slate-50 p-5 text-left">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <span className="text-xs font-medium text-slate-500">
                        Reference ID
                      </span>
                      <span className="font-mono text-sm font-bold text-brand-700">
                        {confirmed.referenceCode}
                      </span>
                    </div>
                    <dl className="mt-3 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-slate-500">Vehicle</dt>
                        <dd className="font-semibold text-forest-950">
                          {confirmed.vehicleName}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500">Plan</dt>
                        <dd className="font-semibold text-forest-950">
                          {DURATION_META[confirmed.rentalDuration].label}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500">Platform</dt>
                        <dd className="font-semibold text-forest-950">
                          {confirmed.deliveryPlatform}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-slate-500">City & Start Date</dt>
                        <dd className="font-semibold text-forest-950">
                          {confirmed.city} · {confirmed.preferredStartDate}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                    <a
                      href={buildWhatsAppUrl(
                        settings.whatsappNumber,
                        `Hi Rocket Rides! I just submitted booking ${confirmed.referenceCode}.\nName: ${confirmed.fullName}\nCity: ${confirmed.city}\nVehicle: ${confirmed.vehicleName}\nPlan: ${DURATION_META[confirmed.rentalDuration].label}\nPlatform: ${confirmed.deliveryPlatform}\nStart Date: ${confirmed.preferredStartDate}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest-800"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Confirm on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-forest-950 transition hover:bg-slate-50"
                    >
                      New Booking
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="text-lg font-bold text-forest-950">
                        Rental Request Form
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        No upfront payment required to submit a request.
                      </p>
                    </div>
                    {onOpenTrackModal && (
                      <button
                        type="button"
                        onClick={onOpenTrackModal}
                        className="text-xs font-semibold text-brand-700 hover:underline"
                      >
                        Track existing booking →
                      </button>
                    )}
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-full-name"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                        <input
                          id="booking-full-name"
                          name="fullName"
                          type="text"
                          required
                          minLength={2}
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-forest-950 placeholder:text-slate-400 focus:border-forest-950 focus:outline-none focus:ring-2 focus:ring-forest-950/10"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="booking-mobile"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Mobile Number
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                        <input
                          id="booking-mobile"
                          name="mobileNumber"
                          type="tel"
                          required
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-forest-950 placeholder:text-slate-400 focus:border-forest-950 focus:outline-none focus:ring-2 focus:ring-forest-950/10"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-city"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        City
                      </label>
                      <div className="relative">
                        <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                        <input
                          id="booking-city"
                          name="city"
                          type="text"
                          required
                          minLength={2}
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="e.g., Bengaluru, Pune"
                          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-forest-950 placeholder:text-slate-400 focus:border-forest-950 focus:outline-none focus:ring-2 focus:ring-forest-950/10"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="booking-platform"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Delivery Platform
                      </label>
                      <select
                        id="booking-platform"
                        name="deliveryPlatform"
                        value={selectedPlatform}
                        onChange={(e) => onPlatformChange(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-forest-950 focus:border-forest-950 focus:outline-none focus:ring-2 focus:ring-forest-950/10"
                      >
                        {DELIVERY_PLATFORMS.map((platform) => (
                          <option key={platform} value={platform}>
                            {platform}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-vehicle"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Preferred Vehicle
                    </label>
                    <select
                      id="booking-vehicle"
                      name="vehicleId"
                      required
                      value={selectedVehicleId}
                      onChange={(e) => onVehicleChange(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-forest-950 focus:border-forest-950 focus:outline-none focus:ring-2 focus:ring-forest-950/10"
                    >
                      {bookableVehicles.length === 0 ? (
                        <option value="">No bookable vehicles available</option>
                      ) : (
                        bookableVehicles.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name} — {AVAILABILITY_META[v.availability].label}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Rental Plan
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {(["WEEKLY", "MONTHLY"] as RentalDuration[]).map(
                          (dur) => {
                            const active = selectedDuration === dur;
                            return (
                              <button
                                key={dur}
                                type="button"
                                onClick={() => onDurationChange(dur)}
                                className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                                  active
                                    ? "border-forest-950 bg-forest-950 text-white"
                                    : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                                }`}
                              >
                                {dur.charAt(0) + dur.slice(1).toLowerCase()}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="booking-start-date"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Preferred Start Date
                      </label>
                      <div className="relative">
                        <Calendar className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                        <input
                          id="booking-start-date"
                          name="preferredStartDate"
                          type="date"
                          required
                          min={todayDate}
                          value={preferredStartDate}
                          onChange={(e) => setPreferredStartDate(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-forest-950 focus:border-forest-950 focus:outline-none focus:ring-2 focus:ring-forest-950/10"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || bookableVehicles.length === 0}
                    className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-950 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting Request...
                      </>
                    ) : (
                      "Submit Booking Request"
                    )}
                  </button>
                </form>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
