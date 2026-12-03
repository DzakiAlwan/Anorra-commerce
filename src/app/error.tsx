"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error boundary:", error);
  }, [error]);

  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8fafc",
          color: "#172033",
          fontFamily: "Arial, sans-serif",
          padding: "24px",
        }}
      >
        <main
          style={{
            maxWidth: "420px",
            width: "100%",
            padding: "32px",
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "12px",
            textAlign: "center",
            boxSizing: "border-box",
          }}
        >
          <h2>Terjadi kesalahan</h2>

          <p style={{ color: "#64748b", fontSize: "14px" }}>
            Aplikasi mengalami gangguan. Silakan coba muat ulang halaman.
          </p>

          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: "20px",
              padding: "12px 24px",
              border: "none",
              borderRadius: "999px",
              background: "#003366",
              color: "#ffffff",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Coba lagi
          </button>

          <p style={{ marginTop: "20px", fontSize: "13px" }}>
            Kembali ke{" "}
            <a href="/" style={{ color: "#0288d1", fontWeight: "600" }}>
              beranda
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
