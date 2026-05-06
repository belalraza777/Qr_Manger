"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const emptyStatus = { type: "idle", message: "" };

// Dashboard page with QR list and actions.
export default function Dashboard() {
  const [qrs, setQrs] = useState([]);
  const [status, setStatus] = useState({ type: "loading", message: "Loading..." });
  const [actionStatus, setActionStatus] = useState(emptyStatus);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", url: "" });

  const hasQrs = useMemo(() => Array.isArray(qrs) && qrs.length > 0, [qrs]);

  // Fetch the user's QR list.
  async function loadQrs() {
    setStatus({ type: "loading", message: "Loading..." });

    try {
      const response = await fetch("/api/qr", {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();

      if (!response.ok) {
        setQrs([]);
        setStatus({ type: "error", message: data.message || "Unable to load QRs." });
        return;
      }

      setQrs(data?.data || []);
      setStatus({ type: "success", message: "" });
    } catch (error) {
      setQrs([]);
      setStatus({ type: "error", message: "Network error. Try again." });
    }
  }

  // Load data on first render.
  useEffect(() => {
    loadQrs();
  }, []);

  // Start editing a QR row.
  function startEdit(qr) {
    setEditId(qr.qrId);
    setEditForm({ title: qr.title || "", url: qr.originalUrl || "" });
    setActionStatus(emptyStatus);
  }

  // Reset edit state for the row.
  function cancelEdit() {
    setEditId(null);
    setEditForm({ title: "", url: "" });
  }

  // Persist edits for a QR row.
  async function saveEdit(qrId) {
    setActionStatus({ type: "loading", message: "Saving..." });

    try {
      const response = await fetch(`/api/qr/${qrId}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editForm.title, url: editForm.url }),
      });

      const data = await response.json();

      if (!response.ok) {
        setActionStatus({ type: "error", message: data.message || "Update failed." });
        return;
      }

      setQrs((prev) =>
        prev.map((item) => (item.qrId === qrId ? { ...item, ...data.data } : item))
      );
      setActionStatus({ type: "success", message: "QR updated." });
      setEditId(null);
      setEditForm({ title: "", url: "" });
    } catch (error) {
      setActionStatus({ type: "error", message: "Network error. Try again." });
    }
  }

  // Delete a QR row after confirmation.
  async function deleteQr(qrId) {
    if (!window.confirm("Delete this QR?")) {
      return;
    }

    setActionStatus({ type: "loading", message: "Deleting..." });

    try {
      const response = await fetch(`/api/qr/${qrId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        setActionStatus({ type: "error", message: data.message || "Delete failed." });
        return;
      }

      setQrs((prev) => prev.filter((item) => item.qrId !== qrId));
      setActionStatus({ type: "success", message: "QR deleted." });
    } catch (error) {
      setActionStatus({ type: "error", message: "Network error. Try again." });
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-neutral-500">Manage your QR destinations and links.</p>
        </div>
        <Link className="rounded bg-black px-4 py-2 text-sm font-semibold text-white" href="/create">
          Create new QR
        </Link>
      </header>

      {status.type === "error" ? (
        <p className="text-sm text-red-600">{status.message}</p>
      ) : null}

      {actionStatus.type !== "idle" ? (
        <p
          className={`text-sm ${
            actionStatus.type === "error" ? "text-red-600" : "text-green-600"
          }`}
        >
          {actionStatus.message}
        </p>
      ) : null}

      {status.type === "loading" ? (
        <p className="text-sm text-neutral-500">Loading your QR codes...</p>
      ) : null}

      {!hasQrs && status.type === "success" ? (
        <div className="rounded-3xl border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-600">
          No QR codes yet. Create one to get started.
        </div>
      ) : null}

      {hasQrs ? (
        <section className="grid gap-4">
          {qrs.map((qr) => {
            const isEditing = editId === qr.qrId;

            return (
              <article key={qr.qrId} className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="text-sm text-neutral-500">Short link</div>
                    <Link className="text-base font-semibold text-black underline" href={qr.qrUrl}>
                      {qr.qrUrl}
                    </Link>
                    <div className="text-xs text-neutral-500">Scans: {qr.scanCount || 0}</div>
                  </div>
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <button
                          className="rounded bg-black px-3 py-1.5 text-xs font-semibold text-white"
                          type="button"
                          onClick={() => saveEdit(qr.qrId)}
                        >
                          Save
                        </button>
                        <button
                          className="rounded border border-neutral-300 px-3 py-1.5 text-xs font-semibold"
                          type="button"
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="rounded border border-neutral-300 px-3 py-1.5 text-xs font-semibold"
                          type="button"
                          onClick={() => startEdit(qr)}
                        >
                          Edit
                        </button>
                        <button
                          className="rounded border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600"
                          type="button"
                          onClick={() => deleteQr(qr.qrId)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid gap-4 text-sm sm:grid-cols-[160px_1fr]">
                  {isEditing ? (
                    <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
                      <label className="flex flex-col gap-1">
                        Title
                        <input
                          className="rounded border border-neutral-300 px-3 py-2"
                          type="text"
                          value={editForm.title}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, title: event.target.value }))
                          }
                          placeholder="Optional label"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        Destination URL
                        <input
                          className="rounded border border-neutral-300 px-3 py-2"
                          type="url"
                          value={editForm.url}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, url: event.target.value }))
                          }
                          placeholder="https://example.com"
                          required
                        />
                      </label>
                    </div>
                  ) : (
                    <>
                      {qr.qrImage ? (
                        <div className="flex flex-col items-center gap-3 rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
                          <img
                            className="h-32 w-32 rounded bg-white p-2"
                            src={qr.qrImage}
                            alt="QR code"
                          />
                          <a
                            className="inline-flex rounded border border-neutral-300 px-3 py-1 text-xs font-semibold"
                            href={qr.qrImage}
                            download={`qr-${qr.shortId}.png`}
                          >
                            Download PNG
                          </a>
                        </div>
                      ) : null}
                      <div className="space-y-3">
                        <div>
                          <p className="text-neutral-500">Title</p>
                          <p className="mt-1 font-medium text-neutral-900">
                            {qr.title || "Untitled"}
                          </p>
                        </div>
                        <div>
                          <p className="text-neutral-500">Destination URL</p>
                          <p className="mt-1 break-all font-medium text-neutral-900">
                            {qr.originalUrl}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      ) : null}
    </main>
  );
}
