"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV = {
  PATIENT: [
    { href: "/patient/dashboard", label: "Overview" },
    { href: "/patient/appointments", label: "Appointments" },
    { href: "/patient/records", label: "Records & Prescriptions" },
  ],
  DOCTOR: [
    { href: "/doctor/dashboard", label: "Overview" },
    { href: "/doctor/appointments", label: "Appointments" },
  ],
  ADMIN: [
    { href: "/admin/dashboard", label: "Overview" },
    { href: "/admin/appointments", label: "Appointments" },
    { href: "/admin/users", label: "Users & Staff" },
  ],
};

export default function Shell({ role, name, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const items = NAV[role] || [];

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen md:flex">
      <aside className="md:w-56 border-b md:border-b-0 md:border-r border-pine-100 md:min-h-screen bg-white">
        <div className="p-6">
          <Link href="/" className="font-display text-lg tracking-tight">
            Meridian Health
          </Link>
          <p className="text-xs uppercase tracking-widest text-pine-900/40 mt-1">{role.toLowerCase()} portal</p>
        </div>
        <nav className="px-3 flex md:flex-col gap-1 flex-wrap">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-2 rounded-sm text-sm ${
                pathname === item.href ? "bg-pine-700 text-paper" : "text-pine-900/70 hover:bg-pine-50"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-6 mt-auto hidden md:block">
          <p className="text-sm font-medium">{name}</p>
          <button onClick={logout} className="text-xs text-clay mt-2 hover:underline">
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-10 max-w-5xl">{children}</main>
    </div>
  );
}
