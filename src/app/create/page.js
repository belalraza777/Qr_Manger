"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FaCheckCircle, FaCopy, FaDownload, FaExternalLinkAlt, FaLink, FaQrcode } from "react-icons/fa";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";

export default function CreateQRCode() {
  useProtectedRoute();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState({ type: "idle" });
  const [result, setResult] = useState(null);

  async function handleCopy(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard.");
    } catch (error) {
      toast.error("Unable to copy.");
    }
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
        body: JSON.stringify({ title, url }),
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
      <div className={`grid gap-6 ${result ? "lg:grid-cols-[1.05fr_0.95fr]" : ""}`}>
        <form className="theme-card space-y-4 rounded-3xl p-6" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1 text-sm text-[var(--color-ink)]">
            <span className="inline-flex items-center gap-2">
              <FaQrcode className="h-3.5 w-3.5 text-[var(--color-ink-70)]" />
              Title
            </span>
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

          <button
            className="btn btn-primary"
            type="submit"
            disabled={status.type === "loading"}
          >
            {status.type === "loading" ? "Creating..." : "Create QR"}
          </button>
        </form>

        {result ? (
          <section className="theme-card grid gap-6 rounded-3xl p-6 text-sm sm:grid-cols-[220px_1fr]">
          {result.qrImage ? (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-[rgba(26,26,31,0.08)] bg-[rgba(150,226,255,0.25)] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-ink-70)]">
                <FaCheckCircle className="h-3.5 w-3.5 text-[var(--color-orange)]" />
                QR ready
              </div>
              <img className="h-44 w-44 rounded-2xl bg-white p-3" src={result.qrImage} alt="QR code" />
              <a
                className="btn btn-secondary btn-sm"
                href={result.qrImage}
                download={`qr-${result.shortId}.png`}
              >
                <FaDownload className="h-3.5 w-3.5" />
                Download PNG
              </a>
            </div>
          ) : null}
          <div className="space-y-4">
            <div>
              <p className="text-[var(--color-ink-70)]">Short link</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <a
                  className="font-medium text-[var(--color-ink)] underline"
                  href={result.qrUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {result.qrUrl}
                </a>
                <button className="btn btn-secondary btn-sm" type="button" onClick={() => handleCopy(result.qrUrl)}>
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
          </div>
        </section>
        ) : null}
      </div>
    </main>
  );
}
