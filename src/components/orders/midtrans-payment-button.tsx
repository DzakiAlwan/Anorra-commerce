"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { confirmMidtransPaymentAction, createMidtransPaymentAction } from "@/server/actions/orders";

type SnapPaymentOptions = {
  onSuccess?: () => void;
  onPending?: () => void;
  onError?: (error: unknown) => void;
  onClose?: () => void;
};

declare global {
  interface Window {
    snap?: {
      pay: (token: string, options: SnapPaymentOptions) => void;
    };
  }
}

type MidtransPaymentButtonProps = {
  orderNumber: string;
  accessToken: string;
};

function loadSnapScript(scriptUrl: string, clientKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.snap) {
      resolve();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>("script[data-midtrans-snap]");

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Gagal memuat Midtrans Snap.")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.src = scriptUrl;
    script.async = true;
    script.setAttribute("data-client-key", clientKey);
    script.setAttribute("data-midtrans-snap", "true");
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Gagal memuat Midtrans Snap."));
    document.body.appendChild(script);
  });
}

type Feedback = {
  status: "success" | "pending" | "error";
  message: string;
};

export function MidtransPaymentButton({ orderNumber, accessToken }: MidtransPaymentButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function handlePay() {
    setLoading(true);
    setFeedback(null);

    const result = await createMidtransPaymentAction(orderNumber, accessToken);

    if (!result.ok) {
      setFeedback({ status: "error", message: result.error });
      setLoading(false);
      return;
    }

    try {
      await loadSnapScript(result.scriptUrl, result.clientKey);
      setLoading(false);

      if (!window.snap) {
        window.location.assign(result.redirectUrl);
        return;
      }

      window.snap.pay(result.snapToken, {
        onSuccess: async () => {
          const confirmed = await confirmMidtransPaymentAction(orderNumber, accessToken);
          setFeedback({
            status:
              confirmed.status === "error"
                ? "error"
                : confirmed.status === "pending"
                  ? "pending"
                  : "success",
            message: confirmed.message,
          });
          router.refresh();
        },
        onPending: () => {
          setFeedback({
            status: "pending",
            message:
              "Pembayaran sedang diproses. Status akan diperbarui setelah Midtrans mengonfirmasi.",
          });
          router.refresh();
        },
        onError: (paymentError) => {
          setFeedback({
            status: "error",
            message:
              paymentError instanceof Error
                ? paymentError.message
                : "Pembayaran gagal. Silakan coba lagi.",
          });
        },
        onClose: () => {
          setFeedback({
            status: "pending",
            message: "Jendela pembayaran ditutup. Tagihan masih menunggu pembayaran.",
          });
        },
      });
    } catch (caughtError) {
      setFeedback({
        status: "error",
        message: caughtError instanceof Error ? caughtError.message : "Gagal memuat Midtrans Snap.",
      });
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handlePay}
        disabled={loading}
        className="inline-flex w-full items-center justify-center rounded-full border border-primary bg-primary px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-transparent hover:text-primary disabled:pointer-events-none disabled:opacity-60"
      >
        {loading ? "Menyiapkan pembayaran..." : "Bayar dengan Midtrans"}
      </button>

      {feedback ? (
        <p
          role={feedback.status === "error" ? "alert" : "status"}
          className={`text-[12px] ${
            feedback.status === "error"
              ? "text-red-600"
              : feedback.status === "pending"
                ? "text-amber-700"
                : "text-emerald-700"
          }`}
        >
          {feedback.message}
        </p>
      ) : null}
    </div>
  );
}
