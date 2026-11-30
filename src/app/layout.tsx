import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Tribey Sports",
  description: "College sports tournaments: fixtures, standings and player stats",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-brand-surface font-sans text-slate-800 antialiased">{children}</body>
    </html>
  );
}
