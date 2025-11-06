"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import Link from "next/link";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-50 flex items-center transition-all duration-200 border-b backdrop-blur-md",
        scrolled
          ? "bg-white/90 border-slate-200 shadow-sm"
          : "bg-white/70 border-transparent"
      )}
      style={{ height: "64px" }}
    >
      <nav className="container flex w-full items-center justify-between px-4">
        {/* Left: Logo */}
        <div className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-black text-white text-[13px] leading-none">
            ⛴️
          </span>
          <span>FreightAI</span>
        </div>

        {/* Center nav links */}
        <div className="hidden md:flex items-center gap-6 text-sm text-slate-600">
          <a href="#features" className="hover:text-slate-900">
            Features
          </a>
          <a href="#demo" className="hover:text-slate-900">
            Demo
          </a>
        </div>

        {/* Right auth actions */}
        <div className="flex items-center gap-3 text-sm">
          <Link href="/signin" className="text-slate-700 hover:text-slate-900">
            Sign In
          </Link>

          <Link
            href="/signup"
            className="rounded-lg bg-slate-900 px-3 py-2 font-medium text-white hover:bg-black"
          >
            Get Started
          </Link>
        </div>
      </nav>
    </header>
  );
}
