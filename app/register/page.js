"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState("PATIENT");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    dateOfBirth: "",
    bloodGroup: "",
    specialty: "",
    licenseNo: "",
    feePerVisit: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          role,
          feePerVisit: form.feePerVisit ? Number(form.feePerVisit) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }
      const dest = role === "DOCTOR" ? "/doctor/dashboard" : "/patient/dashboard";
      router.push(dest);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="font-display text-lg mb-8 inline-block">
          Meridian Health
        </Link>
        <p className="eyebrow mb-2">Create account</p>
        <h1 className="font-display text-3xl mb-6">Join Meridian.</h1>

        <div className="flex gap-2 mb-6">
          {["PATIENT", "DOCTOR"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`pill flex-1 justify-center py-2 ${
                role === r ? "bg-pine-700 text-paper" : "bg-pine-50 text-pine-900/60"
              }`}
            >
              {r === "PATIENT" ? "I'm a patient" : "I'm a doctor"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full name</label>
            <input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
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
              minLength={6}
              className="input"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>

          {role === "PATIENT" ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Date of birth</label>
                <input
                  type="date"
                  className="input"
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Blood group</label>
                <input
                  className="input"
                  placeholder="O+"
                  value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                />
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="label">Specialty</label>
                <input
                  required
                  className="input"
                  placeholder="Cardiology"
                  value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">License no.</label>
                  <input
                    required
                    className="input"
                    value={form.licenseNo}
                    onChange={(e) => setForm({ ...form, licenseNo: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Fee per visit ($)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    className="input"
                    value={form.feePerVisit}
                    onChange={(e) => setForm({ ...form, feePerVisit: e.target.value })}
                  />
                </div>
              </div>
            </>
          )}

          {error && <p className="text-sm text-clay">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-sm text-pine-900/60">
          Already registered?{" "}
          <Link href="/login" className="text-pine-700 underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
