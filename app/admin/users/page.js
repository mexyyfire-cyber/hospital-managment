"use client";

import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { useSession } from "@/lib/useSession";

export default function AdminUsers() {
  const { session, loading } = useSession();
  const [users, setUsers] = useState([]);

  async function load() {
    const d = await fetch("/api/users").then((r) => r.json());
    setUsers(d.users || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function changeRole(id, role) {
    await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    load();
  }

  async function removeUser(id) {
    if (!confirm("Remove this user? This can't be undone.")) return;
    await fetch(`/api/users/${id}`, { method: "DELETE" });
    load();
  }

  if (loading || !session) return <div className="p-10 text-sm text-pine-900/50">Loading…</div>;

  return (
    <Shell role="ADMIN" name={session.name}>
      <p className="eyebrow mb-2">Directory</p>
      <h1 className="font-display text-3xl mb-8">Users &amp; staff.</h1>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-pine-100 text-left text-xs uppercase tracking-widest text-pine-900/40">
              <th className="p-4 font-medium">Name</th>
              <th className="p-4 font-medium">Email</th>
              <th className="p-4 font-medium">Role</th>
              <th className="p-4 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pine-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-4">{u.name}</td>
                <td className="p-4 text-pine-900/60">{u.email}</td>
                <td className="p-4">
                  <select
                    value={u.role}
                    onChange={(e) => changeRole(u.id, e.target.value)}
                    disabled={u.id === session.id}
                    className="input py-1.5 text-xs w-auto"
                  >
                    <option value="PATIENT">PATIENT</option>
                    <option value="DOCTOR">DOCTOR</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
                <td className="p-4">
                  {u.id !== session.id && (
                    <button onClick={() => removeUser(u.id)} className="text-xs text-clay underline">
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
