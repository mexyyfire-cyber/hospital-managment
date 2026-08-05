"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import { useSession } from "@/lib/useSession";
import { StatusPill, formatDate } from "@/components/ui";

export default function DoctorDashboard() {
  const { session, loading } = useSession();
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    fetch("/api/appointments").then((r) => r.json()).then((d) => setAppointments(d.appointments || []));
  }, []);

  if (loading || !session) return <div className="p-10 text-sm text-pine-900/50">Loading…</div>;

  const today = new Date().toDateString();
  const todays = appointments.filter((a) => new Date(a.date).toDateString() === today && a.status !== "CANCELLED");
  const pending = appointments.filter((a) => a.status === "PENDING");

  return (
    <Shell role="DOCTOR" name={session.name}>
      <p className="eyebrow mb-2">Overview</p>
      <h1 className="font-display text-3xl mb-8">Good to see you, Dr. {session.name.split(" ").pop()}.</h1>

      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-pine-900/40 mb-1">Today's visits</p>
          <p className="font-display text-3xl">{todays.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-pine-900/40 mb-1">Awaiting confirmation</p>
          <p className="font-display text-3xl">{pending.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-pine-900/40 mb-1">Total patients seen</p>
          <p className="font-display text-3xl">{appointments.filter((a) => a.status === "COMPLETED").length}</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl">Today's schedule</h2>
        <Link href="/doctor/appointments" className="text-sm text-pine-700 underline">
          View all →
        </Link>
      </div>

      <div className="card divide-y divide-pine-100">
        {todays.length === 0 && <p className="p-5 text-sm text-pine-900/50">No visits scheduled for today.</p>}
        {todays.map((a) => (
          <div key={a.id} className="p-5 flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">{a.patient.name}</p>
              <p className="text-xs text-pine-900/50 mt-0.5">{formatDate(a.date)} — {a.reason}</p>
            </div>
            <StatusPill status={a.status} />
          </div>
        ))}
      </div>
    </Shell>
  );
}
