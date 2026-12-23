"use client";

import { useRef } from "react";
import { useQRCode } from "next-qrcode";
import { FaCheckCircle, FaCopy, FaDownload, FaExternalLinkAlt, FaTimes } from "react-icons/fa";
import toast from "react-hot-toast";

const DOWNLOAD_OUTPUT_SIZE = 1024;
const DOWNLOAD_RENDER_SIZE = 2048;

export default function CreateQrResultModal({
  isOpen,
  result,
  onClose,
  onCopy,
  styleOptions,
}) {
  const { Canvas } = useQRCode();
  const qrPreviewCanvasRef = useRef(null);
  const qrDownloadCanvasRef = useRef(null);

  if (!isOpen || !result) {
    return null;
  }

  function handleDownloadCanvasQr() {
    const canvas =
      qrDownloadCanvasRef.current?.querySelector("canvas") ||
      qrPreviewCanvasRef.current?.querySelector("canvas");

    if (!canvas) {
      toast.error("QR preview not ready yet.");
      return;
    }

    try {
      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = DOWNLOAD_OUTPUT_SIZE;
      exportCanvas.height = DOWNLOAD_OUTPUT_SIZE;

      const context = exportCanvas.getContext("2d");
      if (!context) {
        toast.error("Unable to prepare QR image.");
        return;
      }

      context.imageSmoothingEnabled = false;
      context.drawImage(canvas, 0, 0, DOWNLOAD_OUTPUT_SIZE, DOWNLOAD_OUTPUT_SIZE);

      const dataUrl = exportCanvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `qr-${result?.shortId || "preview"}.png`;
      link.click();
    } catch (error) {
      toast.error("Unable to download QR image.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[rgba(12,16,24,0.55)] p-3 sm:flex sm:items-center sm:justify-center sm:p-4">
      <section className="theme-card mx-auto w-full max-w-3xl rounded-3xl p-4 sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[var(--color-ink)]">QR created</h2>
            <p className="text-sm text-[var(--color-ink-70)]">Preview, copy, open, or download your new QR.</p>
          </div>
          <button className="btn btn-secondary btn-sm" type="button" onClick={onClose}>
            <FaTimes className="h-3.5 w-3.5" />
            Close
          </button>
        </div>

        <div className="grid gap-6 text-sm sm:grid-cols-[240px_1fr]">
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-[rgba(26,26,31,0.08)] bg-[rgba(150,226,255,0.25)] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-ink-70)]">
              <FaCheckCircle className="h-3.5 w-3.5 text-[var(--color-orange)]" />
              QR ready
            </div>
            <div ref={qrPreviewCanvasRef} className="rounded-2xl bg-white p-3">
              <Canvas
                text={result.qrUrl}
                options={{
                  errorCorrectionLevel: styleOptions.errorCorrectionLevel,
                  margin: styleOptions.margin,
                  scale: styleOptions.scale,
                  width: styleOptions.width,
                  color: {
                    dark: `${styleOptions.darkColor}FF`,
                    light: `${styleOptions.lightColor}FF`,
                  },
                }}
              />
            </div>
            <div ref={qrDownloadCanvasRef} className="hidden">
              <Canvas
                text={result.qrUrl}
                options={{
                  errorCorrectionLevel: styleOptions.errorCorrectionLevel,
                  margin: styleOptions.margin,
                  width: DOWNLOAD_RENDER_SIZE,
                  color: {
                    dark: `${styleOptions.darkColor}FF`,
                    light: `${styleOptions.lightColor}FF`,
                  },
                }}
              />
            </div>
            <button className="btn btn-secondary btn-sm" type="button" onClick={handleDownloadCanvasQr}>
              <FaDownload className="h-3.5 w-3.5" />
              Download PNG
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-[var(--color-ink-70)]">Short link</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <a
                  className="min-w-0 break-all font-medium text-[var(--color-ink)] underline"
                  href={result.qrUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {result.qrUrl}
                </a>
                <button className="btn btn-secondary btn-sm" type="button" onClick={() => onCopy(result.qrUrl)}>
                  <FaCopy className="h-3.5 w-3.5" />
                  Copy link
                </button>
                <a
                  className="btn btn-primary btn-sm"
                  href={result.qrUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FaExternalLinkAlt className="h-3.5 w-3.5" />
                  Open
                </a>
              </div>
            </div>
            <div>
              <p className="text-[var(--color-ink-70)]">Original URL</p>
              <p className="mt-1 break-all font-medium text-[var(--color-ink)]">{result.originalUrl}</p>
            </div>
            <div>
              <p className="text-[var(--color-ink-70)]">Title</p>
              <p className="mt-1 font-medium text-[var(--color-ink)]">{result.title || "Untitled"}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button className="btn btn-primary w-full sm:w-auto" type="button" onClick={onClose}>
            Close And Create New
          </button>
        </div>
      </section>
    </div>
  );
}
