"use client";

import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { useSession } from "@/lib/useSession";
import { StatusPill, formatDate, formatMoney } from "@/components/ui";

export default function AdminAppointments() {
  const { session, loading } = useSession();
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    fetch("/api/appointments").then((r) => r.json()).then((d) => setAppointments(d.appointments || []));
  }, []);

  if (loading || !session) return <div className="p-10 text-sm text-pine-900/50">Loading…</div>;

  const filtered = filter === "ALL" ? appointments : appointments.filter((a) => a.status === filter);

  return (
    <Shell role="ADMIN" name={session.name}>
      <p className="eyebrow mb-2">All appointments</p>
      <h1 className="font-display text-3xl mb-8">Every visit, one ledger.</h1>

      <div className="flex gap-2 mb-4">
        {["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`pill ${filter === s ? "bg-pine-700 text-paper" : "bg-pine-50 text-pine-900/60"}`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="card divide-y divide-pine-100">
        {filtered.length === 0 && <p className="p-5 text-sm text-pine-900/50">No appointments match this filter.</p>}
        {filtered.map((a) => (
          <div key={a.id} className="p-5 flex items-center justify-between gap-4 text-sm">
            <div>
              <p className="font-medium">
                {a.patient.name} → Dr. {a.doctor.name}
              </p>
              <p className="text-xs text-pine-900/50 mt-0.5">{formatDate(a.date)} — {a.reason}</p>
            </div>
            <div className="flex items-center gap-3">
              {a.payment && <span className="text-xs text-pine-900/50">{formatMoney(a.payment.amount)}</span>}
              <StatusPill status={a.status} />
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}
