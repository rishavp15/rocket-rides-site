import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const plusJakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  variable: "--font-plus-jakarta",
  weight: "200 800",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  variable: "--font-jetbrains-mono",
  weight: "400 800",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rocket Rides | Electric Scooter Rental — Your Ride. Your Work. Your Earnings.",
  description:
    "Affordable and hassle-free electric scooter rentals built for Swiggy, Zomato, Blinkit, Zepto, Amazon, and Flipkart delivery partners.",
  keywords: [
    "Rocket Rides",
    "Electric Scooty Rental",
    "electric scooter rental",
    "electric scooter rent for delivery",
    "gig worker scooter rental",
    "Swiggy Zomato scooter rent",
    "Blinkit Zepto scooter rental",
  ],
  openGraph: {
    title: "Rocket Rides — Electric Scooter Rental",
    description:
      "Rent reliable electric scooters on weekly or monthly plans built for delivery partners.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-forest-900">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
