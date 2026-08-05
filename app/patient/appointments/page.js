"use client";

import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { useSession } from "@/lib/useSession";
import { StatusPill, formatDate, formatMoney } from "@/components/ui";

export default function PatientAppointments() {
  const { session, loading } = useSession();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctorId: "", date: "", time: "", reason: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const [a, d] = await Promise.all([
      fetch("/api/appointments").then((r) => r.json()),
      fetch("/api/doctors").then((r) => r.json()),
    ]);
    setAppointments(a.appointments || []);
    setDoctors(d.doctors || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function book(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const isoDate = new Date(`${form.date}T${form.time}`).toISOString();
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doctorId: form.doctorId, date: isoDate, reason: form.reason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not book appointment.");
        return;
      }
      setForm({ doctorId: "", date: "", time: "", reason: "" });
      load();
    } finally {
      setBusy(false);
    }
  }

  async function cancel(id) {
    await fetch(`/api/appointments/${id}`, { method: "DELETE" });
    load();
  }

  async function pay(paymentId) {
    await fetch(`/api/payments/${paymentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method: "card" }),
    });
    load();
  }

  if (loading || !session) return <div className="p-10 text-sm text-pine-900/50">Loading…</div>;

  return (
    <Shell role="PATIENT" name={session.name}>
      <p className="eyebrow mb-2">Appointments</p>
      <h1 className="font-display text-3xl mb-8">Book &amp; manage visits.</h1>

      <div className="grid lg:grid-cols-[320px_1fr] gap-8">
        <form onSubmit={book} className="card p-5 h-fit space-y-4">
          <h2 className="font-display text-lg mb-1">Book a visit</h2>
          <div>
            <label className="label">Doctor</label>
            <select
              required
              className="input"
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
            >
              <option value="">Select a doctor</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  Dr. {d.name} — {d.specialty} ({formatMoney(d.feePerVisit)})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Date</label>
              <input
                type="date"
                required
                className="input"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Time</label>
              <input
                type="time"
                required
                className="input"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label">Reason for visit</label>
            <textarea
              required
              className="input"
              rows={3}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
          </div>
          {error && <p className="text-sm text-clay">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? "Booking…" : "Book appointment"}
          </button>
        </form>

        <div className="card divide-y divide-pine-100">
          {appointments.length === 0 && <p className="p-5 text-sm text-pine-900/50">No appointments yet.</p>}
          {appointments.map((a) => (
            <div key={a.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-sm">Dr. {a.doctor.name} · {a.doctor.specialty}</p>
                  <p className="text-xs text-pine-900/50 mt-0.5">{formatDate(a.date)} — {a.reason}</p>
                </div>
                <StatusPill status={a.status} />
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-3 text-xs">
                {a.payment && (
                  <span className="flex items-center gap-2">
                    Invoice: {formatMoney(a.payment.amount)}
                    <StatusPill status={a.payment.status} />
                    {a.payment.status === "UNPAID" && (
                      <button onClick={() => pay(a.payment.id)} className="text-pine-700 underline">
                        Pay now
                      </button>
                    )}
                  </span>
                )}
                {a.status === "PENDING" || a.status === "CONFIRMED" ? (
                  <button onClick={() => cancel(a.id)} className="text-clay underline">
                    Cancel
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}
