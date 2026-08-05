"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(params.get("error") === "unauthorized" ? "You don't have access to that page." : "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }
      const dest =
        data.user.role === "ADMIN" ? "/admin/dashboard" : data.user.role === "DOCTOR" ? "/doctor/dashboard" : "/patient/dashboard";
      router.push(dest);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  function fill(email) {
    setForm({ email, password: "password123" });
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link href="/" className="font-display text-lg mb-8 inline-block">
          Meridian Health
        </Link>
        <p className="eyebrow mb-2">Sign in</p>
        <h1 className="font-display text-3xl mb-8">Welcome back.</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              required
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              required
              className="input"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          {error && <p className="text-sm text-clay">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-pine-100 text-xs text-pine-900/60 space-y-2">
          <p>Demo accounts (password: password123):</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => fill("admin@hms.com")} className="pill bg-pine-50 hover:bg-pine-100">
              admin@hms.com
            </button>
            <button onClick={() => fill("doctor@hms.com")} className="pill bg-pine-50 hover:bg-pine-100">
              doctor@hms.com
            </button>
            <button onClick={() => fill("patient@hms.com")} className="pill bg-pine-50 hover:bg-pine-100">
              patient@hms.com
            </button>
          </div>
        </div>

        <p className="mt-6 text-sm text-pine-900/60">
          No account?{" "}
          <Link href="/register" className="text-pine-700 underline">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}
