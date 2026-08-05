"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import { useSession } from "@/lib/useSession";
import { StatusPill, formatDate, formatMoney } from "@/components/ui";

export default function PatientDashboard() {
  const { session, loading } = useSession();
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    fetch("/api/appointments").then((r) => r.json()).then((d) => setAppointments(d.appointments || []));
    fetch("/api/payments").then((r) => r.json()).then((d) => setPayments(d.payments || []));
  }, []);

  if (loading || !session) return <div className="p-10 text-sm text-pine-900/50">Loading…</div>;

  const upcoming = appointments.filter((a) => a.status !== "CANCELLED" && a.status !== "COMPLETED").slice(0, 5);
  const unpaid = payments.filter((p) => p.status === "UNPAID");

  return (
    <Shell role="PATIENT" name={session.name}>
      <p className="eyebrow mb-2">Overview</p>
      <h1 className="font-display text-3xl mb-8">Welcome back, {session.name.split(" ")[0]}.</h1>

      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-pine-900/40 mb-1">Upcoming visits</p>
          <p className="font-display text-3xl">{upcoming.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-pine-900/40 mb-1">Unpaid invoices</p>
          <p className="font-display text-3xl">{unpaid.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-pine-900/40 mb-1">Total visits</p>
          <p className="font-display text-3xl">{appointments.length}</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl">Upcoming appointments</h2>
        <Link href="/patient/appointments" className="text-sm text-pine-700 underline">
          Book new →
        </Link>
      </div>

      <div className="card divide-y divide-pine-100">
        {upcoming.length === 0 && <p className="p-5 text-sm text-pine-900/50">No upcoming appointments yet.</p>}
        {upcoming.map((a) => (
          <div key={a.id} className="p-5 flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">Dr. {a.doctor.name} · {a.doctor.specialty}</p>
              <p className="text-xs text-pine-900/50 mt-0.5">{formatDate(a.date)} — {a.reason}</p>
            </div>
            <StatusPill status={a.status} />
          </div>
        ))}
      </div>
    </Shell>
  );
}
