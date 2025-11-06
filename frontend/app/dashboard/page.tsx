"use client";

import { useEffect, useState } from "react";
import { getToken } from "@/lib/auth";
import { apiMe } from "@/lib/api";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/DashboardHeader";

export default function DashboardHomePage() {
  const [name, setName] = useState("User");
  const router = useRouter();

  // auth protect
  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/signin");
      return;
    }

    apiMe(token)
      .then((data) => {
        const base = (data.email || "").split("@")[0] || "User";
        setName(base);
      })
      .catch(() => {
        router.replace("/signin");
      });
  }, [router]);

  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* shared dashboard header */}
      <DashboardHeader name={name} active="dashboard" />

      <section className="container mx-auto px-4 py-8">
        {/* Welcome */}
        <h1 className="text-3xl font-extrabold text-slate-900">
          Welcome back, {name}!
        </h1>
        <p className="mt-2 text-[15px] text-slate-600 max-w-3xl">
          Here's what's happening with your freight operations today.
        </p>

        {/* Action buttons row */}
        <div className="mt-6 grid gap-4 lg:grid-cols-4">
          <button className="flex items-center justify-center gap-2 rounded-md bg-black px-4 py-3 text-white text-[15px] font-medium hover:bg-slate-900">
            <span className="text-[16px] font-semibold leading-none">＋</span>
            <span>Generate Quote</span>
          </button>

          <button
            onClick={() => router.push("/dashboard/upload-rates")}
            className="flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-3 text-[15px] font-medium text-slate-900 hover:bg-slate-50"
          >
            <span className="text-[15px]">📤</span>
            <span>Upload Rate Sheet</span>
          </button>

          <button className="flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-3 text-[15px] font-medium text-slate-900 hover:bg-slate-50">
            <span className="text-[15px]">📄</span>
            <span>View All Quotes</span>
          </button>

          <button className="flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-3 text-[15px] font-medium text-slate-900 hover:bg-slate-50">
            <span className="text-[15px]">🔍</span>
            <span>Search Rates</span>
          </button>
        </div>

        {/* KPIs row */}
        <div className="mt-6 grid gap-4 lg:grid-cols-4">
          <KpiCard
            title="Quotes This Month"
            icon="📄"
            value="0"
            footer="↗ 12%"
            footerClass="text-emerald-600"
          />
          <KpiCard
            title="Won Quotes"
            icon="🎯"
            value="0"
            footer="0% win rate"
            footerClass="text-emerald-600"
          />
          <KpiCard
            title="Pending Quotes"
            icon="🕒"
            value="0"
            footer="Awaiting response"
            footerClass="text-slate-600"
          />
          <KpiCard
            title="Avg Response Time"
            icon="📈"
            value="0s"
            footer="✓ 96% faster"
            footerClass="text-emerald-600"
          />
        </div>

        {/* bottom grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Rate Trends */}
          <div className="lg:col-span-2 rounded-xl bg-[#1e2634] text-white border border-slate-800 shadow-md">
            <div className="p-5">
              <h3 className="font-semibold mb-4 text-white text-[15px]">
                Interactive Rate Trends
              </h3>

              <div className="grid gap-4 md:grid-cols-3 text-slate-900">
                <LaneCard
                  route="Asia → Europe"
                  price="$2,400"
                  delta="+5.2%"
                  tone="up"
                />
                <LaneCard
                  route="Asia → North America"
                  price="$3,200"
                  delta="-2.8%"
                  tone="down"
                />
                <LaneCard
                  route="Europe → North America"
                  price="$1,800"
                  delta="+0.1%"
                  tone="flat"
                />
              </div>

              <div className="mt-6 h-48 rounded-md border border-white/10 bg-slate-800/60" />
            </div>
          </div>

          {/* Recent Quotes */}
          <div className="rounded-xl bg-white border border-slate-200 shadow-md flex flex-col">
            <div className="flex items-center gap-2 p-5 border-b border-slate-200">
              <span className="text-[15px]">📄</span>
              <h3 className="font-semibold text-slate-900 text-[16px]">
                Recent Quotes
              </h3>
            </div>

            <div className="flex-1 p-6 flex flex-col items-center text-center text-slate-500">
              <div className="text-4xl">📄</div>
              <div className="mt-3 text-[15px] text-slate-600 font-medium">
                No quotes yet
              </div>
              <div className="mt-2 text-[13px] text-slate-500">
                Generate Your First Quote
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/* helpers */

function KpiCard({
  title,
  icon,
  value,
  footer,
  footerClass,
}: {
  title: string;
  icon: string;
  value: string;
  footer: string;
  footerClass: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div className="text-slate-600 text-sm">{title}</div>
        <div className="text-slate-800 text-[16px]">{icon}</div>
      </div>
      <div className="mt-2 text-3xl font-bold text-slate-900">{value}</div>
      <div className={`mt-2 text-sm ${footerClass}`}>{footer}</div>
    </div>
  );
}

function LaneCard({
  route,
  price,
  delta,
  tone,
}: {
  route: string;
  price: string;
  delta: string;
  tone: "up" | "down" | "flat";
}) {
  const color =
    tone === "up"
      ? "text-emerald-600"
      : tone === "down"
      ? "text-red-500"
      : "text-slate-400";

  const arrow = tone === "up" ? "↗" : tone === "down" ? "↘" : "•";

  return (
    <div className="rounded-md bg-white/95 p-4 border border-slate-200">
      <div className="text-[14px] text-slate-700 font-medium">{route}</div>
      <div className="text-2xl font-bold text-slate-900">{price}</div>
      <div className={`text-[13px] font-medium ${color}`}>
        {arrow} {delta}
      </div>
    </div>
  );
}
