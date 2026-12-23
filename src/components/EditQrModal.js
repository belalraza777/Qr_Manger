"use client";

import { FaSave, FaTimes } from "react-icons/fa";

const FIELD_HELP = {
  title: "Optional label shown in the dashboard.",
  url: "Where the short QR link should redirect.",
  width: "Preview/output width used for this QR.",
  margin: "Quiet zone around the QR for better scanning.",
  scale: "Preview scale for the QR rendering.",
  errorCorrectionLevel: "Higher levels help if the QR gets damaged.",
  darkColor: "Color of the QR modules.",
  lightColor: "Background color behind the QR.",
};

export default function EditQrModal({
  isOpen,
  qr,
  form,
  onChange,
  onSave,
  onClose,
  isSaving,
}) {
  if (!isOpen || !qr) {
    return null;
  }

  function updateField(field, value) {
    onChange((prev) => ({ ...prev, [field]: value }));
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[rgba(12,16,24,0.55)] p-3 sm:flex sm:items-center sm:justify-center sm:p-4">
      <section className="theme-card mx-auto w-full max-w-3xl rounded-3xl p-4 sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-(--color-ink)">Edit QR</h2>
            <p className="text-sm text-(--color-ink-70)">Update the destination and design settings for this QR.</p>
          </div>
          <button className="btn btn-secondary btn-sm" type="button" onClick={onClose}>
            <FaTimes className="h-3.5 w-3.5" />
            Close
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-(--color-ink)">
            Title
            <p className="text-xs text-(--color-ink-70)">{FIELD_HELP.title}</p>
            <input
              className="input-base"
              type="text"
              value={form.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="Optional label"
            />
          </label>

          <label className="flex flex-col gap-1 text-(--color-ink)">
            Destination URL
            <p className="text-xs text-(--color-ink-70)">{FIELD_HELP.url}</p>
            <input
              className="input-base"
              type="url"
              value={form.url}
              onChange={(event) => updateField("url", event.target.value)}
              placeholder="https://example.com"
              required
            />
          </label>

          <label className="flex flex-col gap-1 text-(--color-ink)">
            Width
            <p className="text-xs text-(--color-ink-70)">{FIELD_HELP.width}</p>
            <input
              className="input-base"
              type="number"
              min="120"
              max="600"
              value={form.width}
              onChange={(event) => updateField("width", Number(event.target.value || 120))}
            />
          </label>

          <label className="flex flex-col gap-1 text-(--color-ink)">
            Margin
            <p className="text-xs text-(--color-ink-70)">{FIELD_HELP.margin}</p>
            <input
              className="input-base"
              type="number"
              min="0"
              max="10"
              value={form.margin}
              onChange={(event) => updateField("margin", Number(event.target.value || 0))}
            />
          </label>

          <label className="flex flex-col gap-1 text-(--color-ink)">
            Scale
            <p className="text-xs text-(--color-ink-70)">{FIELD_HELP.scale}</p>
            <input
              className="input-base"
              type="number"
              min="1"
              max="12"
              value={form.scale}
              onChange={(event) => updateField("scale", Number(event.target.value || 1))}
            />
          </label>

          <label className="flex flex-col gap-1 text-(--color-ink)">
            Error correction
            <p className="text-xs text-(--color-ink-70)">{FIELD_HELP.errorCorrectionLevel}</p>
            <select
              className="input-base"
              value={form.errorCorrectionLevel}
              onChange={(event) => updateField("errorCorrectionLevel", event.target.value)}
            >
              <option value="L">Low (L)</option>
              <option value="M">Medium (M)</option>
              <option value="Q">Quartile (Q)</option>
              <option value="H">High (H)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-(--color-ink)">
            Foreground color
            <p className="text-xs text-(--color-ink-70)">{FIELD_HELP.darkColor}</p>
            <input
              className="input-base h-11"
              type="color"
              value={form.darkColor}
              onChange={(event) => updateField("darkColor", event.target.value)}
            />
          </label>

          <label className="flex flex-col gap-1 text-(--color-ink)">
            Background color
            <p className="text-xs text-(--color-ink-70)">{FIELD_HELP.lightColor}</p>
            <input
              className="input-base h-11"
              type="color"
              value={form.lightColor}
              onChange={(event) => updateField("lightColor", event.target.value)}
            />
          </label>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button className="btn btn-secondary w-full sm:w-auto" type="button" onClick={onClose}>
            <FaTimes className="h-3.5 w-3.5" />
            Cancel
          </button>
          <button className="btn btn-primary w-full sm:w-auto" type="button" onClick={() => onSave(qr.qrId)} disabled={isSaving}>
            <FaSave className="h-3.5 w-3.5" />
            {isSaving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </section>
    </div>
  );
}
