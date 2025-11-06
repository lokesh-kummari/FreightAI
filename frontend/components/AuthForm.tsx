"use client";

import { useState } from "react";
import { apiSignup, apiLogin } from "@/lib/api";
import { setToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);

    try {
      if (mode === "signup") {
        await apiSignup(email, password);
      }

      const res = await apiLogin(email, password);
      setToken(res.access_token);

      router.replace("/dashboard");
    } catch (e: any) {
      setErr(e.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md mx-auto bg-white p-6 rounded-2xl shadow border border-slate-200 space-y-4"
    >
      <h1 className="text-2xl font-bold text-slate-900">
        {mode === "signin" ? "Sign In" : "Create your account"}
      </h1>

      <div className="space-y-2">
        <label className="text-sm text-slate-600">Email</label>
        <input
          type="email"
          required
          className="w-full rounded-lg border border-slate-300 px-4 py-2 outline-none focus:ring-2 focus:ring-slate-900"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm text-slate-600">Password</label>
        <input
          type="password"
          required
          minLength={6}
          className="w-full rounded-lg border border-slate-300 px-4 py-2 outline-none focus:ring-2 focus:ring-slate-900"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      {err && <div className="text-sm text-red-600">{err}</div>}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-lg bg-slate-900 text-white py-2.5 hover:bg-black disabled:opacity-50 text-sm font-medium"
      >
        {busy
          ? "Please wait…"
          : mode === "signin"
          ? "Sign In"
          : "Create Account"}
      </button>

      <p className="text-sm text-slate-600 text-center">
        {mode === "signin" ? (
          <>
            No account?{" "}
            <a href="/signup" className="text-slate-900 font-semibold">
              Sign up
            </a>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <a href="/signin" className="text-slate-900 font-semibold">
              Sign in
            </a>
          </>
        )}
      </p>
    </form>
  );
}
