"use client";

import { clearToken } from "@/lib/auth";
import { useRouter } from "next/navigation";
import clsx from "clsx";

export default function DashboardHeader({
  name,
  active,
}: {
  name: string;
  active: "dashboard" | "upload" | "quotes" | "rates" | "summary" | "bot";
}) {
  const router = useRouter();

  function handleLogout() {
    clearToken();
    router.replace("/signin");
  }

  const baseLink =
    "text-[14px] text-slate-700 hover:text-slate-900 transition-colors flex items-center gap-1";
  const activeLink =
    "text-[14px] font-semibold text-slate-900 flex items-center gap-1";

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="container mx-auto flex flex-wrap items-center justify-between px-4 py-3">
        {/* LEFT: Brand + Nav */}
        <div className="flex flex-wrap items-center gap-6">
          {/* Brand */}
          <div className="flex items-center gap-2 font-semibold text-slate-900 text-[15px]">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-black text-white text-[13px] leading-none">
              ⛴️
            </span>
            <span>FreightAI</span>
          </div>

          {/* Navigation */}
          <nav className="flex flex-wrap items-center gap-4">
            <a
              href="/dashboard"
              className={clsx(active === "dashboard" ? activeLink : baseLink)}
            >
              Dashboard
            </a>

            <a
              href="/dashboard/upload-rates"
              className={clsx(active === "upload" ? activeLink : baseLink)}
            >
              Upload Rates
            </a>

            <a
              href="#"
              className={clsx(active === "quotes" ? activeLink : baseLink)}
            >
              Quotes
            </a>

            <a
              href="#"
              className={clsx(active === "rates" ? activeLink : baseLink)}
            >
              Freight Rates
            </a>

            <a
              href="#"
              className={clsx(active === "summary" ? activeLink : baseLink)}
            >
              Data Summary
            </a>

            <a
              href="#"
              className={clsx(active === "bot" ? activeLink : baseLink)}
            >
              <span className="text-[14px]">🧠</span>
              <span>FreightBot</span>
            </a>
          </nav>
        </div>

        {/* RIGHT: User + Logout */}
        <div className="flex items-center gap-4 text-[14px]">
          <span className="text-slate-700">{name}</span>
          <button
            onClick={handleLogout}
            className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
