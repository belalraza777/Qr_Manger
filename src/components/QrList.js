"use client";

import QrCard from "./QrCard";

export default function QrList({
  qrs,
  status,
  hasLoaded,
  getQrCustomization,
  qrDownloadCanvasRefs,
  onEdit,
  onDelete,
}) {
  return (
    <>
      {status.type === "loading" && (
        <p
          className="text-sm"
          style={{ color: "var(--color-ink-70)" }}
        >
          Loading your QR codes...
        </p>
      )}

      {!qrs.length && hasLoaded && status.type !== "loading" && (
        <div
          className="rounded-3xl border border-dashed border-[rgba(26,26,31,0.3)] bg-white/70 p-8 text-center text-sm"
          style={{ color: "var(--color-ink-70)" }}
        >
          No QR codes yet. Create one to get started.
        </div>
      )}

      {qrs.length > 0 && (
        <section className="grid gap-4">
          {qrs.map((qr) => (
            <QrCard
              key={qr.qrId}
              qr={qr}
              customization={getQrCustomization(qr.customization)}
              qrDownloadCanvasRefs={qrDownloadCanvasRefs}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </section>
      )}
    </>
  );
}