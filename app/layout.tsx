import type { Metadata } from "next";
import { Dancing_Script, Nunito, Playfair_Display } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-heading", display: "swap" });
const dancing = Dancing_Script({ subsets: ["latin"], variable: "--font-script", display: "swap" });
const nunito = Nunito({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: "Planner",
  description: "A private, local-first personal notebook for your days, goals, learning, and life.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body className={`${playfair.variable} ${dancing.variable} ${nunito.variable}`}>{children}</body></html>;
}
