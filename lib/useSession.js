"use client";

import { useEffect, useState } from "react";

export function useSession() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => setSession(data.user))
      .finally(() => setLoading(false));
  }, []);

  return { session, loading };
}
