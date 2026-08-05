const TONES = {
  PENDING: "bg-bone text-clay",
  CONFIRMED: "bg-pine-100 text-pine-800",
  COMPLETED: "bg-pine-700 text-paper",
  CANCELLED: "bg-pine-900/10 text-pine-900/40 line-through",
  UNPAID: "bg-bone text-clay",
  PAID: "bg-pine-100 text-pine-800",
  REFUNDED: "bg-pine-900/10 text-pine-900/40",
};

export function StatusPill({ status }) {
  return <span className={`pill ${TONES[status] || "bg-pine-50 text-pine-900/60"}`}>{status}</span>;
}

export function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatMoney(amount) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(amount || 0);
}
