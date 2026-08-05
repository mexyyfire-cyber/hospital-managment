import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-pine-100">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-sm bg-pine-700 flex items-center justify-center text-paper text-sm font-display">
              +
            </div>
            <span className="font-display text-lg tracking-tight">Meridian Health</span>
          </div>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/login" className="btn-secondary">
              Sign in
            </Link>
            <Link href="/register" className="btn-primary">
              Register
            </Link>
          </nav>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <p className="eyebrow mb-4">Ledger 01 — Intake</p>
          <h1 className="font-display text-5xl leading-[1.05] mb-6">
            One record,
            <br />
            from waiting room
            <br />
            to prescription.
          </h1>
          <p className="text-pine-900/70 max-w-md mb-8 leading-relaxed">
            Meridian keeps appointments, charts, and billing in a single thread —
            so nothing gets re-typed, re-asked, or lost between departments.
          </p>
          <div className="flex gap-3">
            <Link href="/register" className="btn-primary">
              Book as a patient
            </Link>
            <Link href="/login" className="btn-secondary">
              Staff sign in
            </Link>
          </div>
        </div>

        <div className="card p-6">
          <p className="eyebrow mb-4">Today's board</p>
          <ul className="divide-y divide-pine-100">
            {[
              { time: "09:00", who: "J. Doe → Dr. Chen", tag: "Confirmed", tone: "bg-pine-100 text-pine-800" },
              { time: "09:30", who: "R. Alvarez → Dr. Chen", tag: "Pending", tone: "bg-bone text-clay" },
              { time: "10:15", who: "M. Osei → Dr. Patel", tag: "Confirmed", tone: "bg-pine-100 text-pine-800" },
              { time: "11:00", who: "A. Kim → Dr. Patel", tag: "Completed", tone: "bg-pine-700 text-paper" },
            ].map((row) => (
              <li key={row.time} className="flex items-center justify-between py-3 text-sm">
                <span className="font-mono text-pine-900/60 w-14">{row.time}</span>
                <span className="flex-1">{row.who}</span>
                <span className={`pill ${row.tone}`}>{row.tag}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16 border-t border-pine-100 grid md:grid-cols-4 gap-8">
        {[
          { n: "Patients", d: "Book appointments, view charts, and pay invoices from one dashboard." },
          { n: "Doctors", d: "Review a daily schedule, write diagnoses, and issue prescriptions." },
          { n: "Records", d: "Every visit links its diagnosis, prescription, and payment together." },
          { n: "Admin", d: "Manage staff accounts and oversee every appointment in the system." },
        ].map((f) => (
          <div key={f.n}>
            <h3 className="font-display text-lg mb-2">{f.n}</h3>
            <p className="text-sm text-pine-900/60 leading-relaxed">{f.d}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-pine-100 py-8">
        <div className="max-w-6xl mx-auto px-6 text-xs text-pine-900/50">
          Demo accounts — password123 — admin@hms.com · doctor@hms.com · patient@hms.com
        </div>
      </footer>
    </main>
  );
}
