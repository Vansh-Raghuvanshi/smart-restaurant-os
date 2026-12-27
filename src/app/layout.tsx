import type { Metadata } from "next";
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { RestaurantProvider } from "@/context/RestaurantContext";
import { ThemeProvider } from "@/context/ThemeContext";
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
  title: "HEARTOS — Multi-Tenant Smart Restaurant Operating System",
  description:
    "Your entire restaurant in one intelligent operating system. Connected QR ordering, kitchen display, staff floor management, payments, loyalty, and executive analytics for restaurants, hotels, and cafés.",
};

// Runs before first paint to prevent flashing the wrong theme on reload
const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = window.localStorage.getItem('heartos_theme');
    var theme = (saved === 'dark' || saved === 'light')
      ? saved
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'light';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${fraunces.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full bg-[#FAF9F6] text-[#1C1917] font-sans">
        <ThemeProvider>
          <RestaurantProvider>
            {children}
            <ToastStack />
          </RestaurantProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
