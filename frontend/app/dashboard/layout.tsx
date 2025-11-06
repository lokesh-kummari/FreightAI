import "@/app/globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "FreightAI Dashboard",
  description: "Your freight operations overview",
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased bg-white text-slate-900">{children}</body>
    </html>
  );
}
