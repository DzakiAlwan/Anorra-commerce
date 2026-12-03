"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body>
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            fontFamily: "Arial, sans-serif",
          }}
        >
          <h2>Terjadi Kesalahan</h2>
          <p>Silakan coba kembali.</p>
          <button onClick={() => reset()}>Coba Lagi</button>
        </main>
      </body>
    </html>
  );
}
