import "@/app/globals.css";
import Navbar from "@/components/Navbar";
import type { ReactNode } from "react";

export const metadata = {
  title: "FreightAI – Your Complete Freight Rate Repository",
  description:
    "Upload rate sheets, extract with AI, and generate freight quotes with analytics.",
};

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#f6f8fb] text-slate-900">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
