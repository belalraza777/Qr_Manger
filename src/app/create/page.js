"use client";

import Link from "next/link";
import { useState } from "react";

export default function CreateQRCode() {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState({ type: "idle", message: "" });
  const [result, setResult] = useState(null);

  // Handle form submission to create a new QR code.
  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ type: "loading", message: "Creating QR..." });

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
        setStatus({ type: "error", message: data.message || "QR creation failed." });
        return;
      }

      // Keep the latest successful QR visible for quick copy and testing.
      setResult(data?.data || null);
      setStatus({ type: "success", message: data.message || "QR created." });
    } catch (error) {
      setResult(null);
      setStatus({ type: "error", message: "Network error. Try again." });
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 px-6 py-16">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Create QR</h1>
        <p className="text-sm text-neutral-500">Add a destination URL and generate a short QR link.</p>
      </header>

      <form className="space-y-4 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1 text-sm">
          Title
          <input
            className="rounded border border-neutral-300 px-3 py-2"
            type="text"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Optional label for this QR"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Destination URL
          <input
            className="rounded border border-neutral-300 px-3 py-2"
            type="url"
            name="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://example.com"
            required
          />
        </label>

        <button
          className="rounded bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          type="submit"
          disabled={status.type === "loading"}
        >
          {status.type === "loading" ? "Creating..." : "Create QR"}
        </button>
      </form>

      {status.type !== "idle" ? (
        <p className={`text-sm ${status.type === "error" ? "text-red-600" : "text-green-600"}`}>
          {status.message}
        </p>
      ) : null}

      {result ? (
        <section className="grid gap-6 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm text-sm sm:grid-cols-[180px_1fr]">
          {result.qrImage ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
              <img className="h-40 w-40 rounded bg-white p-2" src={result.qrImage} alt="QR code" />
              <a
                className="inline-flex rounded border border-neutral-300 px-3 py-1 text-xs font-semibold"
                href={result.qrImage}
                download={`qr-${result.shortId}.png`}
              >
                Download PNG
              </a>
            </div>
          ) : null}
          <div className="space-y-4">
            <div>
              <p className="text-neutral-500">Short link</p>
              <Link className="mt-1 block font-medium text-black underline" href={result.qrUrl}>
                {result.qrUrl}
              </Link>
            </div>
            <div>
              <p className="text-neutral-500">Original URL</p>
              <p className="mt-1 break-all font-medium text-neutral-900">{result.originalUrl}</p>
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
