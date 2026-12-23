
"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { FaPlus } from "react-icons/fa";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import EditQrModal from "@/components/EditQrModal";
import useDashboardQrsStore, {
  getQrCustomization,
} from "@/store/dashboardQrsStore";
import QrList from "../../components/QrList";



export default function Dashboard() {
  useProtectedRoute();

  // Shared refs let each QR card access its hidden high-resolution canvas.
  const qrDownloadCanvasRefs = useRef({});

  const qrs = useDashboardQrsStore((state) => state.qrs);
  const status = useDashboardQrsStore((state) => state.status);
  const hasLoaded = useDashboardQrsStore((state) => state.hasLoaded);
  const editId = useDashboardQrsStore((state) => state.editId);
  const isSaving = useDashboardQrsStore((state) => state.isSaving);
  const editForm = useDashboardQrsStore((state) => state.editForm);
  const setEditForm = useDashboardQrsStore((state) => state.setEditForm);
  const loadQrs = useDashboardQrsStore((state) => state.loadQrs);
  const startEdit = useDashboardQrsStore((state) => state.startEdit);
  const cancelEdit = useDashboardQrsStore((state) => state.cancelEdit);
  const saveEdit = useDashboardQrsStore((state) => state.saveEdit);
  const deleteQr = useDashboardQrsStore((state) => state.deleteQr);

  useEffect(() => {
    void loadQrs();
  }, [loadQrs]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <p
            className="text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: "var(--color-ink-70)" }}
          >
            Overview
          </p>

          <h1
            className="text-3xl font-semibold tracking-tight"
            style={{ color: "var(--color-ink)" }}
          >
            Dashboard
          </h1>

          <p
            className="text-sm"
            style={{ color: "var(--color-ink-70)" }}
          >
            Manage your QR destinations and links.
          </p>
        </div>

        <Link className="btn btn-primary" href="/create">
          <FaPlus className="h-4 w-4" />
          Create new QR
        </Link>
      </header>

      <QrList
        qrs={qrs}
        status={status}
        hasLoaded={hasLoaded}
        getQrCustomization={getQrCustomization}
        qrDownloadCanvasRefs={qrDownloadCanvasRefs}
        onEdit={startEdit}
        onDelete={deleteQr}
      />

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
