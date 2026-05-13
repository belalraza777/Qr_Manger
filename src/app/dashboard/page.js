"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQRCode } from "next-qrcode";
import { FaDownload, FaEdit, FaEye, FaPlus, FaTrashAlt } from "react-icons/fa";
import toast from "react-hot-toast";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import EditQrModal from "@/components/EditQrModal";

const DOWNLOAD_OUTPUT_SIZE = 1024;
const DOWNLOAD_RENDER_SIZE = 2048;
const DEFAULT_CUSTOMIZATION = {
  width: 220,
  margin: 3,
  scale: 4,
  errorCorrectionLevel: "M",
  darkColor: "#010599",
  lightColor: "#ffbf60",
};

function getQrCustomization(customization = {}) {
  return {
    ...DEFAULT_CUSTOMIZATION,
    ...customization,
  };
}

// Dashboard page with QR list and actions.
export default function Dashboard() {
  useProtectedRoute();
  const { Canvas } = useQRCode();
  const qrDownloadCanvasRefs = useRef({});
  const [qrs, setQrs] = useState([]);
  const [status, setStatus] = useState({ type: "loading" });
  const [hasLoaded, setHasLoaded] = useState(false);
  const [editId, setEditId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    url: "",
    width: DEFAULT_CUSTOMIZATION.width,
    margin: DEFAULT_CUSTOMIZATION.margin,
    scale: DEFAULT_CUSTOMIZATION.scale,
    errorCorrectionLevel: DEFAULT_CUSTOMIZATION.errorCorrectionLevel,
    darkColor: DEFAULT_CUSTOMIZATION.darkColor,
    lightColor: DEFAULT_CUSTOMIZATION.lightColor,
  });

  const hasQrs = useMemo(() => Array.isArray(qrs) && qrs.length > 0, [qrs]);

  // Fetch the user's QR list.
  async function loadQrs() {
    setStatus({ type: "loading" });

    try {
      const response = await fetch("/api/qr", {
        method: "GET",
        credentials: "include",
      });
      const data = await response.json();

      if (!response.ok) {
        setQrs([]);
        setStatus({ type: "idle" });
        toast.error(data.message || "Unable to load QRs.");
        return;
      }

      // Ensure newest first (createdAt desc)
      const incoming = Array.isArray(data?.data) ? data.data.slice() : [];
      incoming.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setQrs(incoming);
      setStatus({ type: "idle" });
      setHasLoaded(true);
    } catch (error) {
      setQrs([]);
      setStatus({ type: "idle" });
      toast.error("Network error. Try again.");
    }
  }

  // Load data on first render.
  useEffect(() => {
    loadQrs();
  }, []);

  // Start editing a QR row.
  function startEdit(qr) {
    const customization = getQrCustomization(qr.customization);
    setEditId(qr.qrId);
    setEditForm({
      title: qr.title || "",
      url: qr.originalUrl || "",
      width: customization.width,
      margin: customization.margin,
      scale: customization.scale,
      errorCorrectionLevel: customization.errorCorrectionLevel,
      darkColor: customization.darkColor,
      lightColor: customization.lightColor,
    });
  }

  // Reset edit state for the row.
  function cancelEdit() {
    setEditId(null);
    setEditForm({
      title: "",
      url: "",
      width: DEFAULT_CUSTOMIZATION.width,
      margin: DEFAULT_CUSTOMIZATION.margin,
      scale: DEFAULT_CUSTOMIZATION.scale,
      errorCorrectionLevel: DEFAULT_CUSTOMIZATION.errorCorrectionLevel,
      darkColor: DEFAULT_CUSTOMIZATION.darkColor,
      lightColor: DEFAULT_CUSTOMIZATION.lightColor,
    });
  }

  // Persist edits for a QR row.
  async function saveEdit(qrId) {
    const toastId = toast.loading("Saving changes...");
    setIsSaving(true);

    try {
      const response = await fetch(`/api/qr/${qrId}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editForm.title,
          url: editForm.url,
          customization: {
            width: editForm.width,
            margin: editForm.margin,
            scale: editForm.scale,
            errorCorrectionLevel: editForm.errorCorrectionLevel,
            darkColor: editForm.darkColor,
            lightColor: editForm.lightColor,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Update failed.", { id: toastId });
        return;
      }

      setQrs((prev) =>
        (() => {
          const next = prev.map((item) => (item.qrId === qrId ? { ...item, ...data.data } : item));
          next.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          return next;
        })()
      );
      toast.success("QR updated.", { id: toastId });
      setEditId(null);
      setEditForm({
        title: "",
        url: "",
        width: DEFAULT_CUSTOMIZATION.width,
        margin: DEFAULT_CUSTOMIZATION.margin,
        scale: DEFAULT_CUSTOMIZATION.scale,
        errorCorrectionLevel: DEFAULT_CUSTOMIZATION.errorCorrectionLevel,
        darkColor: DEFAULT_CUSTOMIZATION.darkColor,
        lightColor: DEFAULT_CUSTOMIZATION.lightColor,
      });
    } catch (error) {
      toast.error("Network error. Try again.", { id: toastId });
    } finally {
      setIsSaving(false);
    }
  }

  // Delete a QR row after confirmation.
  async function deleteQr(qrId) {
    if (!window.confirm("Delete this QR?")) {
      return;
    }

    const toastId = toast.loading("Deleting QR...");

    try {
      const response = await fetch(`/api/qr/${qrId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Delete failed.", { id: toastId });
        return;
      }

      setQrs((prev) => prev.filter((item) => item.qrId !== qrId));
      toast.success("QR deleted.", { id: toastId });
    } catch (error) {
      toast.error("Network error. Try again.", { id: toastId });
    }
  }

  // Download PNG from the rendered next-qrcode canvas for a card.
  function downloadCanvasQr(qrId, shortId) {
    const wrapper = qrDownloadCanvasRefs.current[qrId];
    const canvas = wrapper?.querySelector("canvas");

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
      link.download = `qr-${shortId}.png`;
      link.click();
    } catch (error) {
      toast.error("Unable to download QR image.");
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--color-ink-70)" }}>Overview</p>
          <h1 className="text-3xl font-semibold tracking-tight" style={{ color: "var(--color-ink)" }}>Dashboard</h1>
          <p className="text-sm" style={{ color: "var(--color-ink-70)" }}>Manage your QR destinations and links.</p>
        </div>
        <Link className="btn btn-primary" href="/create">
          <FaPlus className="h-4 w-4" />
          Create new QR
        </Link>
      </header>

      {status.type === "loading" ? (
        <p className="text-sm" style={{ color: "var(--color-ink-70)" }}>Loading your QR codes...</p>
      ) : null}

      {!hasQrs && hasLoaded ? (
        <div className="rounded-3xl border border-dashed border-[rgba(26,26,31,0.3)] bg-white/70 p-8 text-center text-sm" style={{ color: "var(--color-ink-70)" }}>
          No QR codes yet. Create one to get started.
        </div>
      ) : null}

      {hasQrs ? (
        <section className="grid gap-4">
          {qrs.map((qr) => {
            const qrCustomization = getQrCustomization(qr.customization);

            return (
              <article key={qr.qrId} className="theme-card rounded-3xl p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-3">
                    <div className="text-sm" style={{ color: "var(--color-ink-70)" }}>Short link</div>
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        className="text-base font-semibold underline"
                        style={{ color: "var(--color-ink)" }}
                        href={qr.qrUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {qr.qrUrl}
                      </a>
                      <span className="theme-pill inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
                        <FaEye className="h-3.5 w-3.5" />
                        {qr.scanCount || 0} scans
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      className="btn btn-secondary btn-sm"
                      type="button"
                      onClick={() => startEdit(qr)}
                    >
                      <FaEdit className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      type="button"
                      onClick={() => deleteQr(qr.qrId)}
                    >
                      <FaTrashAlt className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 text-sm sm:grid-cols-[160px_1fr]">
                  {qr.qrUrl ? (
                    <div className="flex flex-col items-center gap-3 rounded-2xl border border-[rgba(26,26,31,0.08)] bg-[rgba(150,226,255,0.25)] p-4">
                      <div className="rounded-xl bg-white p-2">
                        <Canvas
                          text={qr.qrUrl}
                          options={{
                            errorCorrectionLevel: qrCustomization.errorCorrectionLevel,
                            margin: qrCustomization.margin,
                            scale: qrCustomization.scale,
                            width: 128,
                            color: {
                              dark: `${qrCustomization.darkColor}FF`,
                              light: `${qrCustomization.lightColor}FF`,
                            },
                          }}
                        />
                      </div>
                      <div
                        ref={(element) => {
                          if (element) {
                            qrDownloadCanvasRefs.current[qr.qrId] = element;
                          }
                        }}
                        className="hidden"
                      >
                        <Canvas
                          text={qr.qrUrl}
                          options={{
                            errorCorrectionLevel: qrCustomization.errorCorrectionLevel,
                            margin: qrCustomization.margin,
                            width: DOWNLOAD_RENDER_SIZE,
                            color: {
                              dark: `${qrCustomization.darkColor}FF`,
                              light: `${qrCustomization.lightColor}FF`,
                            },
                          }}
                        />
                      </div>
                      <button
                        className="btn btn-secondary btn-sm"
                        type="button"
                        onClick={() => downloadCanvasQr(qr.qrId, qr.shortId)}
                      >
                        <FaDownload className="h-3.5 w-3.5" />
                        Download PNG
                      </button>
                    </div>
                  ) : null}
                  <div className="space-y-3">
                    <div>
                      <p style={{ color: "var(--color-ink-70)" }}>Created</p>
                      <p className="mt-1 font-medium" style={{ color: "var(--color-ink)" }}>{new Date(qr.createdAt).toLocaleString()}</p>
                    </div>
                    <div>
                      <p style={{ color: "var(--color-ink-70)" }}>Title</p>
                      <p className="mt-1 font-medium" style={{ color: "var(--color-ink)" }}>
                        {qr.title || "Untitled"}
                      </p>
                    </div>
                    <div>
                      <p style={{ color: "var(--color-ink-70)" }}>Destination URL</p>
                      <p className="mt-1 break-all font-medium" style={{ color: "var(--color-ink)" }}>
                        {qr.originalUrl}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : null}

      <EditQrModal
        isOpen={Boolean(editId)}
        qr={qrs.find((item) => item.qrId === editId) || null}
        form={editForm}
        onChange={setEditForm}
        onSave={saveEdit}
        onClose={cancelEdit}
        isSaving={isSaving}
      />
    </main>
  );
}
