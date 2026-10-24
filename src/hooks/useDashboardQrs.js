
"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

export const DEFAULT_CUSTOMIZATION = {
  width: 220,
  margin: 3,
  scale: 4,
  errorCorrectionLevel: "M",
  darkColor: "#010599",
  lightColor: "#ffbf60",
};

export function getQrCustomization(customization = {}) {
  return {
    ...DEFAULT_CUSTOMIZATION,
    ...customization,
  };
}

function getEmptyEditForm() {
  return {
    title: "",
    url: "",
    ...DEFAULT_CUSTOMIZATION,
  };
}

export function useDashboardQrs() {
  const [qrs, setQrs] = useState([]);
  const [status, setStatus] = useState({ type: "loading" });
  const [hasLoaded, setHasLoaded] = useState(false);

  const [editId, setEditId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState(getEmptyEditForm);

  // Fetch QR codes and keep newest items first.
  const loadQrs = useCallback(async () => {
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

      const incoming = Array.isArray(data?.data)
        ? data.data.slice()
        : [];

      incoming.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      setQrs(incoming);
      setStatus({ type: "idle" });
      setHasLoaded(true);
    } catch {
      setQrs([]);
      setStatus({ type: "idle" });
      toast.error("Network error. Try again.");
    }
  }, []);

  useEffect(() => {
    loadQrs();
  }, [loadQrs]);

  // Populate the edit form with the selected QR's current values.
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

  function cancelEdit() {
    setEditId(null);
    setEditForm(getEmptyEditForm());
  }

  // Save changes and update the matching QR in local state.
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
        toast.error(data.message || "Update failed.", {
          id: toastId,
        });
        return;
      }

      setQrs((prev) => {
        const next = prev.map((item) =>
          item.qrId === qrId
            ? { ...item, ...data.data }
            : item
        );

        next.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        return next;
      });

      toast.success("QR updated.", { id: toastId });
      cancelEdit();
    } catch {
      toast.error("Network error. Try again.", { id: toastId });
    } finally {
      setIsSaving(false);
    }
  }

  // Confirm before deleting a QR code.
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
        toast.error(data.message || "Delete failed.", {
          id: toastId,
        });
        return;
      }

      setQrs((prev) =>
        prev.filter((item) => item.qrId !== qrId)
      );

      // Close the modal if its QR was deleted.
      if (editId === qrId) {
        cancelEdit();
      }

      toast.success("QR deleted.", { id: toastId });
    } catch {
      toast.error("Network error. Try again.", { id: toastId });
    }
  }

  const hasQrs = qrs.length > 0;

  return {
    qrs,
    status,
    hasLoaded,
    hasQrs,
    editId,
    isSaving,
    editForm,
    setEditForm,
    loadQrs,
    startEdit,
    cancelEdit,
    saveEdit,
    deleteQr,
  };
}
