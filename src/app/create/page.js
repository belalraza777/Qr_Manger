"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FaLink, FaQrcode } from "react-icons/fa";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import CreateQrResultModal from "@/components/CreateQrResultModal";

const DEFAULT_STYLE_OPTIONS = {
  width: 220,
  margin: 3,
  scale: 4,
  errorCorrectionLevel: "M",
  darkColor: "#010599",
  lightColor: "#ffbf60",
};

export default function CreateQRCode() {
  useProtectedRoute();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [width, setWidth] = useState(DEFAULT_STYLE_OPTIONS.width);
  const [margin, setMargin] = useState(DEFAULT_STYLE_OPTIONS.margin);
  const [scale, setScale] = useState(DEFAULT_STYLE_OPTIONS.scale);
  const [errorCorrectionLevel, setErrorCorrectionLevel] = useState(DEFAULT_STYLE_OPTIONS.errorCorrectionLevel);
  const [darkColor, setDarkColor] = useState(DEFAULT_STYLE_OPTIONS.darkColor);
  const [lightColor, setLightColor] = useState(DEFAULT_STYLE_OPTIONS.lightColor);
  const [status, setStatus] = useState({ type: "idle" });
  const [result, setResult] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  async function handleCopy(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard.");
    } catch (error) {
      toast.error("Unable to copy.");
    }
  }

  function resetFormForNextQr() {
    setTitle("");
    setUrl("");
    setWidth(DEFAULT_STYLE_OPTIONS.width);
    setMargin(DEFAULT_STYLE_OPTIONS.margin);
    setScale(DEFAULT_STYLE_OPTIONS.scale);
    setErrorCorrectionLevel(DEFAULT_STYLE_OPTIONS.errorCorrectionLevel);
    setDarkColor(DEFAULT_STYLE_OPTIONS.darkColor);
    setLightColor(DEFAULT_STYLE_OPTIONS.lightColor);
    setStatus({ type: "idle" });
    setResult(null);
  }

  function handleCloseModal() {
    setIsModalOpen(false);
    resetFormForNextQr();
  }

  // Handle form submission to create a new QR code.
  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ type: "loading" });
    const toastId = toast.loading("Creating QR...");

    try {
      const response = await fetch("/api/qr", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          url,
          customization: {
            width,
            margin,
            scale,
            errorCorrectionLevel,
            darkColor,
            lightColor,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setResult(null);
        setStatus({ type: "idle" });
        toast.error(data.message || "QR creation failed.", { id: toastId });
        return;
      }

      // Keep the latest successful QR visible for quick copy and testing.
      setResult(data?.data || null);
      setIsModalOpen(true);
      setStatus({ type: "idle" });
      toast.success(data.message || "QR created.", { id: toastId });
    } catch (error) {
      setResult(null);
      setStatus({ type: "idle" });
      toast.error("Network error. Try again.", { id: toastId });
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 py-10 sm:px-6 sm:py-12">
      <header className="space-y-2">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-70)]">
          <FaQrcode className="h-3.5 w-3.5" />
          QR Workspace
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">Create QR</h1>
        <p className="text-sm text-[var(--color-ink-70)]">Add a destination URL and generate a short QR link.</p>
      </header>

      <form className="theme-card space-y-4 rounded-3xl p-6" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1 text-sm text-[var(--color-ink)]">
            <span className="inline-flex items-center gap-2">
              <FaQrcode className="h-3.5 w-3.5 text-[var(--color-ink-70)]" />
              Title
            </span>
            <p className="text-xs text-[var(--color-ink-70)]">Optional name to identify this QR later.</p>
            <input
              className="input-base"
              type="text"
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Optional label for this QR"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm text-[var(--color-ink)]">
            <span className="inline-flex items-center gap-2">
              <FaLink className="h-3.5 w-3.5 text-[var(--color-ink-70)]" />
              Destination URL
            </span>
            <p className="text-xs text-[var(--color-ink-70)]">Where users should be redirected when they scan.</p>
            <input
              className="input-base"
              type="url"
              name="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://example.com"
              required
            />
          </label>

          <div className="rounded-2xl border border-[rgba(26,26,31,0.08)] bg-[rgba(255,255,255,0.7)] p-4">
            <p className="text-sm font-medium text-[var(--color-ink)]">QR style (next-qrcode)</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm text-[var(--color-ink)]">
                Width
                <p className="text-xs text-[var(--color-ink-70)]">Preview size in the modal view.</p>
                <input
                  className="input-base"
                  type="number"
                  min="120"
                  max="600"
                  value={width}
                  onChange={(event) => setWidth(Number(event.target.value || 120))}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm text-[var(--color-ink)]">
                Margin
                <p className="text-xs text-[var(--color-ink-70)]">Quiet zone around the QR pattern for scanning.</p>
                <input
                  className="input-base"
                  type="number"
                  min="0"
                  max="10"
                  value={margin}
                  onChange={(event) => setMargin(Number(event.target.value || 0))}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm text-[var(--color-ink)]">
                Scale
                <p className="text-xs text-[var(--color-ink-70)]">Pixel density for preview rendering.</p>
                <input
                  className="input-base"
                  type="number"
                  min="1"
                  max="12"
                  value={scale}
                  onChange={(event) => setScale(Number(event.target.value || 1))}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm text-[var(--color-ink)]">
                Error correction
                <p className="text-xs text-[var(--color-ink-70)]">Higher level is more resilient if QR is damaged.</p>
                <select
                  className="input-base"
                  value={errorCorrectionLevel}
                  onChange={(event) => setErrorCorrectionLevel(event.target.value)}
                >
                  <option value="L">Low (L)</option>
                  <option value="M">Medium (M)</option>
                  <option value="Q">Quartile (Q)</option>
                  <option value="H">High (H)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm text-[var(--color-ink)]">
                Foreground color
                <p className="text-xs text-[var(--color-ink-70)]">Color of dark QR modules.</p>
                <input
                  className="input-base h-11"
                  type="color"
                  value={darkColor}
                  onChange={(event) => setDarkColor(event.target.value)}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm text-[var(--color-ink)] sm:col-span-2">
                Background color
                <p className="text-xs text-[var(--color-ink-70)]">Color behind the QR modules.</p>
                <input
                  className="input-base h-11"
                  type="color"
                  value={lightColor}
                  onChange={(event) => setLightColor(event.target.value)}
                />
              </label>
            </div>
          </div>

          <button
            className="btn btn-primary"
            type="submit"
            disabled={status.type === "loading"}
          >
            {status.type === "loading" ? "Creating..." : "Create QR"}
          </button>
      </form>

      <CreateQrResultModal
        isOpen={isModalOpen}
        result={result}
        onClose={handleCloseModal}
        onCopy={handleCopy}
        styleOptions={{
          width,
          margin,
          scale,
          errorCorrectionLevel,
          darkColor,
          lightColor,
        }}
      />
    </main>
  );
}
