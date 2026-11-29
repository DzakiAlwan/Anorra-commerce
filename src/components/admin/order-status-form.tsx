"use client";

import { useState, useTransition } from "react";
import type { OrderStatus } from "@/generated/prisma/enums";
import { updateOrderStatusAction } from "@/server/actions/orders";

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "PENDING", label: "Menunggu pembayaran" },
  { value: "PAID", label: "Lunas" },
  { value: "PROCESSING", label: "Diproses" },
  { value: "SHIPPED", label: "Dikirim" },
  { value: "COMPLETED", label: "Selesai" },
  { value: "CANCELLED", label: "Dibatalkan" },
];

type OrderStatusFormProps = {
  orderId: string;
  currentStatus: OrderStatus;
};

export function OrderStatusForm({ orderId, currentStatus }: OrderStatusFormProps) {
  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleChange(nextStatus: OrderStatus) {
    setStatus(nextStatus);
    setError(null);

    startTransition(async () => {
      try {
        await updateOrderStatusAction(orderId, nextStatus);
      } catch {
        setStatus(currentStatus);
        setError("Status gagal diperbarui. Coba lagi.");
      }
    });
  }

  return (
    <div className="space-y-2">
      <label htmlFor="order-status" className="text-sm font-semibold text-zinc-500">
        Status pesanan
      </label>
      <select
        id="order-status"
        value={status}
        disabled={pending}
        onChange={(event) => handleChange(event.target.value as OrderStatus)}
        className="w-full rounded-full border border-line bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary disabled:opacity-60 sm:w-56"
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {pending ? <p className="text-xs text-zinc-500">Menyimpan...</p> : null}
      {error ? <p className="text-xs font-medium text-primary">{error}</p> : null}
    </div>
  );
}
