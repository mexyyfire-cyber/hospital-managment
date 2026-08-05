"use client";

import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { useSession } from "@/lib/useSession";
import { formatMoney } from "@/components/ui";

export default function AdminDashboard() {
  const { session, loading } = useSession();
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    fetch("/api/users").then((r) => r.json()).then((d) => setUsers(d.users || []));
    fetch("/api/appointments").then((r) => r.json()).then((d) => setAppointments(d.appointments || []));
    fetch("/api/payments").then((r) => r.json()).then((d) => setPayments(d.payments || []));
  }, []);

  if (loading || !session) return <div className="p-10 text-sm text-pine-900/50">Loading…</div>;

  const revenue = payments.filter((p) => p.status === "PAID").reduce((sum, p) => sum + p.amount, 0);
  const doctors = users.filter((u) => u.role === "DOCTOR").length;
  const patients = users.filter((u) => u.role === "PATIENT").length;

  return (
    <Shell role="ADMIN" name={session.name}>
      <p className="eyebrow mb-2">Overview</p>
      <h1 className="font-display text-3xl mb-8">System at a glance.</h1>

      <div className="grid sm:grid-cols-4 gap-4 mb-10">
        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-pine-900/40 mb-1">Doctors</p>
          <p className="font-display text-3xl">{doctors}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-pine-900/40 mb-1">Patients</p>
          <p className="font-display text-3xl">{patients}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-pine-900/40 mb-1">Appointments</p>
          <p className="font-display text-3xl">{appointments.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-pine-900/40 mb-1">Revenue collected</p>
          <p className="font-display text-3xl">{formatMoney(revenue)}</p>
        </div>
      </div>

      <h2 className="font-display text-xl mb-3">Recently registered</h2>
      <div className="card divide-y divide-pine-100">
        {users.slice(0, 6).map((u) => (
          <div key={u.id} className="p-4 flex items-center justify-between text-sm">
            <span>{u.name}</span>
            <span className="text-xs text-pine-900/50">{u.email}</span>
            <span className="pill bg-pine-50 text-pine-900/60">{u.role}</span>
          </div>
        ))}
      </div>
    </Shell>
  );
}
