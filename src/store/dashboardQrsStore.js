"use client";

import { create } from "zustand";
import toast from "react-hot-toast";

// Fallback design settings used when a QR has partial or missing customization.
export const DEFAULT_CUSTOMIZATION = {
  width: 220,
  margin: 3,
  scale: 4,
  errorCorrectionLevel: "M",
  darkColor: "#010599",
  lightColor: "#ffbf60",
};

// Merge the default design settings with any partial customization from the API.
export function getQrCustomization(customization = {}) {
  return {
    ...DEFAULT_CUSTOMIZATION,
    ...customization,
  };
}

// Start each edit session with a clean form and the default design settings.
function getEmptyEditForm() {
  return {
    title: "",
    url: "",
    ...DEFAULT_CUSTOMIZATION,
  };
}

// Share the QR list, loading state, and edit workflow across dashboard components.
const useDashboardQrsStore = create((set, get) => ({
  qrs: [],
  status: { type: "loading" },
  hasLoaded: false,
  editId: null,
  isSaving: false,
  editForm: getEmptyEditForm(),

  // Accept both a form value and the functional updates used by the edit modal.
  setEditForm: (updater) =>
    set((state) => ({
      editForm:
        typeof updater === "function" ? updater(state.editForm) : updater,
    })),

  // Fetch the user's QRs and keep the newest ones first.
  loadQrs: async () => {
    set({ status: { type: "loading" } });

    try {
      const response = await fetch("/api/qr", {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        set({ qrs: [], status: { type: "idle" } });
        toast.error(data.message || "Unable to load QRs.");
        return;
      }

      const incoming = Array.isArray(data?.data) ? data.data.slice() : [];

      incoming.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      set({ qrs: incoming, status: { type: "idle" }, hasLoaded: true });
    } catch {
      set({ qrs: [], status: { type: "idle" } });
      toast.error("Network error. Try again.");
    }
  },

  // Populate the shared form with the selected QR's current values.
  startEdit: (qr) => {
    const customization = getQrCustomization(qr.customization);

    set({
      editId: qr.qrId,
      editForm: {
        title: qr.title || "",
        url: qr.originalUrl || "",
        width: customization.width,
        margin: customization.margin,
        scale: customization.scale,
        errorCorrectionLevel: customization.errorCorrectionLevel,
        darkColor: customization.darkColor,
        lightColor: customization.lightColor,
      },
    });
  },

  // Close the edit session and clear any unsaved form changes.
  cancelEdit: () =>
    set({
      editId: null,
      editForm: getEmptyEditForm(),
    }),

  // Persist the form, refresh that QR in the shared list, then close the editor.
  saveEdit: async (qrId) => {
    const { editForm } = get();
    const toastId = toast.loading("Saving changes...");
    set({ isSaving: true });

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

      // Merge the response so fields not returned by the update API are preserved.
      set((state) => {
        const next = state.qrs.map((item) =>
          item.qrId === qrId ? { ...item, ...data.data } : item
        );

        next.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        return { qrs: next };
      });

      toast.success("QR updated.", { id: toastId });
      get().cancelEdit();
    } catch {
      toast.error("Network error. Try again.", { id: toastId });
    } finally {
      set({ isSaving: false });
    }
  },

  // Confirm deletion before removing the QR from the API and local store.
  deleteQr: async (qrId) => {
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

      set((state) => ({
        qrs: state.qrs.filter((item) => item.qrId !== qrId),
      }));

      // Close the edit modal if it belongs to the deleted QR.
      if (get().editId === qrId) {
        get().cancelEdit();
      }

      toast.success("QR deleted.", { id: toastId });
    } catch {
      toast.error("Network error. Try again.", { id: toastId });
    }
  },
}));

export default useDashboardQrsStore;
