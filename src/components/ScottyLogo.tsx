import React from "react";
import Image from "next/image";

interface ScottyLogoProps {
  variant?: "dark" | "light";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  fullLockup?: boolean;
}

export function ScottyLogo({
  variant = "light",
  showTagline = false,
  size = "md",
  fullLockup = false,
}: ScottyLogoProps) {
  if (fullLockup) {
    return (
      <div className="inline-flex flex-col items-center select-none">
        <div
          className={`relative overflow-hidden rounded-2xl ${
            variant === "dark" ? "bg-white px-4 py-3 shadow-lg" : ""
          }`}
        >
          <Image
            src="/images/brand/rocket-rides-logo.png"
            alt="Rocket Rides — Electric Scooty Rental"
            width={200}
            height={165}
            priority
            className="h-auto w-40 object-contain sm:w-44"
          />
        </div>
        {showTagline && (
          <span
            className={`mt-2 text-xs font-semibold tracking-wide ${
              variant === "dark" ? "text-brand-200" : "text-slate-500"
            }`}
          >
            Your Ride. Your Work. Your Earnings.
          </span>
        )}
      </div>
    );
  }

  const markSizes = {
    sm: "h-8 w-11",
    md: "h-9 w-12",
    lg: "h-11 w-14",
  };
  const titleSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-xl",
  };

  const primaryText = variant === "dark" ? "text-white" : "text-forest-950";
  const subText = variant === "dark" ? "text-brand-300" : "text-slate-500";
  const taglineText = variant === "dark" ? "text-slate-400" : "text-slate-500";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${markSizes[size]} relative flex shrink-0 items-center justify-center rounded-lg ${
          variant === "dark" ? "bg-white/95 px-1.5 py-0.5 shadow-sm ring-1 ring-white/20" : ""
        }`}
      >
        <Image
          src="/images/brand/rocket-rides-mark.png"
          alt="Rocket Rides emblem"
          width={96}
          height={62}
          priority
          className="h-full w-full object-contain"
        />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${titleSizes[size]} font-bold tracking-tight ${primaryText}`}
        >
          Rocket Rides
        </span>
        <span
          className={`mt-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase ${subText}`}
        >
          Fleet Rentals
        </span>
        {showTagline && (
          <span className={`mt-1 text-xs font-medium ${taglineText}`}>
            Your Ride. Your Work. Your Earnings.
          </span>
        )}
      </div>
    </div>
  );
}
