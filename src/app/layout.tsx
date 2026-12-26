import type { Metadata } from "next";
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { RestaurantProvider } from "@/context/RestaurantContext";
import { ToastStack } from "@/components/shared/ToastStack";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "HearthOS • Kesar & Ember Smart Restaurant OS",
  description:
    "Connected Smart Restaurant Operating System with QR Guest Ordering, Staff Floor Command Center, Kitchen Display System, and Executive Manager Dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${fraunces.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FAF9F6] text-[#1C1917] font-sans">
        <RestaurantProvider>
          {children}
          <ToastStack />
        </RestaurantProvider>
      </body>
    </html>
  );
}
