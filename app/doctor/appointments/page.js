"use client";

import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { useSession } from "@/lib/useSession";
import { StatusPill, formatDate } from "@/components/ui";

const emptyMed = { name: "", dosage: "", frequency: "", duration: "" };

function VisitForm({ appointment, onDone }) {
  const [diagnosis, setDiagnosis] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [notes, setNotes] = useState("");
  const [medicines, setMedicines] = useState([{ ...emptyMed }]);
  const [instructions, setInstructions] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function updateMed(i, field, value) {
    setMedicines((prev) => prev.map((m, idx) => (idx === i ? { ...m, [field]: value } : m)));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const recordRes = await fetch("/api/medical-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId: appointment.id, diagnosis, symptoms, notes }),
      });
      if (!recordRes.ok) {
        const d = await recordRes.json();
        setError(d.error || "Could not save diagnosis.");
        return;
      }

      const cleanMeds = medicines.filter((m) => m.name.trim());
      if (cleanMeds.length > 0) {
        const rxRes = await fetch("/api/prescriptions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ appointmentId: appointment.id, medicines: cleanMeds, instructions }),
        });
        if (!rxRes.ok) {
          const d = await rxRes.json();
          setError(d.error || "Could not save prescription.");
          return;
        }
      }
      onDone();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 p-4 bg-pine-50 rounded-sm space-y-4">
      <div>
        <label className="label">Diagnosis</label>
        <input required className="input" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="label">Symptoms</label>
          <input className="input" value={symptoms} onChange={(e) => setSymptoms(e.target.value)} />
        </div>
        <div>
          <label className="label">Clinical notes</label>
          <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </div>

      <div>
        <label className="label">Prescription</label>
        <div className="space-y-2">
          {medicines.map((m, i) => (
            <div key={i} className="grid grid-cols-4 gap-2">
              <input
                className="input"
                placeholder="Medicine"
                value={m.name}
                onChange={(e) => updateMed(i, "name", e.target.value)}
              />
              <input
                className="input"
                placeholder="Dosage (500mg)"
                value={m.dosage}
                onChange={(e) => updateMed(i, "dosage", e.target.value)}
              />
              <input
                className="input"
                placeholder="Frequency (2x/day)"
                value={m.frequency}
                onChange={(e) => updateMed(i, "frequency", e.target.value)}
              />
              <input
                className="input"
                placeholder="Duration (7 days)"
                value={m.duration}
                onChange={(e) => updateMed(i, "duration", e.target.value)}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setMedicines([...medicines, { ...emptyMed }])}
          className="text-xs text-pine-700 underline mt-2"
        >
          + Add another medicine
        </button>
      </div>

      <div>
        <label className="label">Instructions</label>
        <textarea className="input" rows={2} value={instructions} onChange={(e) => setInstructions(e.target.value)} />
      </div>

      {error && <p className="text-sm text-clay">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary">
        {busy ? "Saving…" : "Save & mark completed"}
      </button>
    </form>
  );
}

export default function DoctorAppointments() {
  const { session, loading } = useSession();
  const [appointments, setAppointments] = useState([]);
  const [openId, setOpenId] = useState(null);

  async function load() {
    const d = await fetch("/api/appointments").then((r) => r.json());
    setAppointments(d.appointments || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(id, status) {
    await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  if (loading || !session) return <div className="p-10 text-sm text-pine-900/50">Loading…</div>;

  return (
    <Shell role="DOCTOR" name={session.name}>
      <p className="eyebrow mb-2">Appointments</p>
      <h1 className="font-display text-3xl mb-8">Your schedule.</h1>

      <div className="card divide-y divide-pine-100">
        {appointments.length === 0 && <p className="p-5 text-sm text-pine-900/50">No appointments yet.</p>}
        {appointments.map((a) => (
          <div key={a.id} className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-sm">{a.patient.name}</p>
                <p className="text-xs text-pine-900/50 mt-0.5">{formatDate(a.date)} — {a.reason}</p>
              </div>
              <StatusPill status={a.status} />
            </div>

            <div className="flex flex-wrap gap-3 mt-3 text-xs">
              {a.status === "PENDING" && (
                <button onClick={() => setStatus(a.id, "CONFIRMED")} className="text-pine-700 underline">
                  Confirm
                </button>
              )}
              {(a.status === "PENDING" || a.status === "CONFIRMED") && (
                <>
                  <button onClick={() => setOpenId(openId === a.id ? null : a.id)} className="text-pine-700 underline">
                    {openId === a.id ? "Close form" : "Add diagnosis & prescription"}
                  </button>
                  <button onClick={() => setStatus(a.id, "CANCELLED")} className="text-clay underline">
                    Cancel
                  </button>
                </>
              )}
              {a.status === "COMPLETED" && a.medicalRecord && (
                <span className="text-pine-900/50">Diagnosis on file: {a.medicalRecord.diagnosis}</span>
              )}
            </div>

            {openId === a.id && (
              <VisitForm
                appointment={a}
                onDone={() => {
                  setOpenId(null);
                  load();
                }}
              />
            )}
          </div>
        ))}
      </div>
    </Shell>
  );
}
