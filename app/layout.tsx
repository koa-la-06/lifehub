import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Life Hub — your quiet place to plan",
  description: "A private, local-first personal notebook for your days, goals, learning, and life.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
