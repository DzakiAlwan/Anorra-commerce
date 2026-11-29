const STATUS_META: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Menunggu pembayaran", className: "border-amber-200 bg-amber-100 text-amber-800" },
  PAID: { label: "Lunas", className: "border-emerald-200 bg-emerald-100 text-emerald-800" },
  PROCESSING: { label: "Diproses", className: "border-sky-200 bg-sky-100 text-sky-800" },
  SHIPPED: { label: "Dikirim", className: "border-blue-200 bg-blue-100 text-blue-800" },
  COMPLETED: { label: "Selesai", className: "border-emerald-200 bg-emerald-100 text-emerald-800" },
  CANCELLED: { label: "Dibatalkan", className: "border-red-200 bg-red-100 text-red-800" },
};

export function OrderStatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? {
    label: status,
    className: "border-line bg-zinc-100 text-zinc-700",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}
