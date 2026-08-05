"use client";

import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { useSession } from "@/lib/useSession";
import { formatDate } from "@/components/ui";

export default function PatientRecords() {
  const { session, loading } = useSession();
  const [records, setRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);

  useEffect(() => {
    fetch("/api/medical-records").then((r) => r.json()).then((d) => setRecords(d.records || []));
    fetch("/api/prescriptions").then((r) => r.json()).then((d) => setPrescriptions(d.prescriptions || []));
  }, []);

  if (loading || !session) return <div className="p-10 text-sm text-pine-900/50">Loading…</div>;

  return (
    <Shell role="PATIENT" name={session.name}>
      <p className="eyebrow mb-2">History</p>
      <h1 className="font-display text-3xl mb-8">Records &amp; prescriptions.</h1>

      <h2 className="font-display text-xl mb-3">Medical records</h2>
      <div className="card divide-y divide-pine-100 mb-10">
        {records.length === 0 && <p className="p-5 text-sm text-pine-900/50">No medical records yet.</p>}
        {records.map((r) => (
          <div key={r.id} className="p-5">
            <p className="text-xs text-pine-900/50 mb-1">
              {formatDate(r.appointment.date)} · Dr. {r.doctor.name} ({r.doctor.specialty})
            </p>
            <p className="font-medium text-sm">Diagnosis: {r.diagnosis}</p>
            {r.symptoms && <p className="text-sm text-pine-900/70 mt-1">Symptoms: {r.symptoms}</p>}
            {r.notes && <p className="text-sm text-pine-900/70 mt-1">Notes: {r.notes}</p>}
          </div>
        ))}
      </div>

      <h2 className="font-display text-xl mb-3">Prescriptions</h2>
      <div className="card divide-y divide-pine-100">
        {prescriptions.length === 0 && <p className="p-5 text-sm text-pine-900/50">No prescriptions yet.</p>}
        {prescriptions.map((p) => (
          <div key={p.id} className="p-5">
            <p className="text-xs text-pine-900/50 mb-2">
              {formatDate(p.appointment.date)} · Dr. {p.doctor.name}
            </p>
            <ul className="space-y-1.5 mb-2">
              {p.medicines.map((m, i) => (
                <li key={i} className="text-sm flex flex-wrap gap-x-2">
                  <span className="font-medium">{m.name}</span>
                  <span className="text-pine-900/60">
                    {m.dosage} · {m.frequency} · {m.duration}
                  </span>
                </li>
              ))}
            </ul>
            {p.instructions && <p className="text-sm text-pine-900/70">Instructions: {p.instructions}</p>}
          </div>
        ))}
      </div>
    </Shell>
  );
}
