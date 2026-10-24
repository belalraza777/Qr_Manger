"use client";

import { useQRCode } from "next-qrcode";
import { FaDownload, FaEdit, FaEye, FaTrashAlt } from "react-icons/fa";
import toast from "react-hot-toast";
import Link from "next/link";

const DOWNLOAD_RENDER_SIZE = 2048;
const DOWNLOAD_OUTPUT_SIZE = 1024;

export default function QrCard({
    qr,
    customization,
    qrDownloadCanvasRefs,
    onEdit,
    onDelete,
}) {
    const { Canvas } = useQRCode();

    function downloadCanvasQr() {
        const wrapper = qrDownloadCanvasRefs.current[qr.qrId];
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
            context.drawImage(
                canvas,
                0,
                0,
                DOWNLOAD_OUTPUT_SIZE,
                DOWNLOAD_OUTPUT_SIZE
            );

            const link = document.createElement("a");
            link.href = exportCanvas.toDataURL("image/png");
            link.download = `qr-${qr.shortId}.png`;
            link.click();
        } catch {
            toast.error("Unable to download QR image.");
        }
    }

    return (
        <article className="theme-card rounded-3xl p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-3">
                    <div
                        className="text-sm"
                        style={{ color: "var(--color-ink-70)" }}
                    >
                        Short link
                    </div>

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

                        <Link
                            href={`/dashboard/analytics/${qr.qrId}`}
                            className="btn btn-secondary btn-sm"
                        >
                            <FaEye className="h-3.5 w-3.5" />
                            View Analytics
                        </Link>
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                        className="btn btn-secondary btn-sm"
                        type="button"
                        onClick={() => onEdit(qr)}
                    >
                        <FaEdit className="h-3.5 w-3.5" />
                        Edit
                    </button>

                    <button
                        className="btn btn-danger btn-sm"
                        type="button"
                        onClick={() => onDelete(qr.qrId)}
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
                                    errorCorrectionLevel: customization.errorCorrectionLevel,
                                    margin: customization.margin,
                                    scale: customization.scale,
                                    width: 128,
                                    color: {
                                        dark: `${customization.darkColor}FF`,
                                        light: `${customization.lightColor}FF`,
                                    },
                                }}
                            />
                        </div>

                        <div
                            ref={(element) => {
                                if (element) {
                                    qrDownloadCanvasRefs.current[qr.qrId] = element;
                                } else {
                                    delete qrDownloadCanvasRefs.current[qr.qrId];
                                }
                            }}
                            className="hidden"
                        >
                            <Canvas
                                text={qr.qrUrl}
                                options={{
                                    errorCorrectionLevel: customization.errorCorrectionLevel,
                                    margin: customization.margin,
                                    width: DOWNLOAD_RENDER_SIZE,
                                    color: {
                                        dark: `${customization.darkColor}FF`,
                                        light: `${customization.lightColor}FF`,
                                    },
                                }}
                            />
                        </div>

                        <button
                            className="btn btn-secondary btn-sm"
                            type="button"
                            onClick={downloadCanvasQr}
                        >
                            <FaDownload className="h-3.5 w-3.5" />
                            Download PNG
                        </button>
                    </div>
                ) : null}

                <div className="space-y-3">
                    <div>
                        <p style={{ color: "var(--color-ink-70)" }}>Created</p>
                        <p
                            className="mt-1 font-medium"
                            style={{ color: "var(--color-ink)" }}
                        >
                            {new Date(qr.createdAt).toLocaleString()}
                        </p>
                    </div>

                    <div>
                        <p style={{ color: "var(--color-ink-70)" }}>Title</p>
                        <p
                            className="mt-1 font-medium"
                            style={{ color: "var(--color-ink)" }}
                        >
                            {qr.title || "Untitled"}
                        </p>
                    </div>

                    <div>
                        <p style={{ color: "var(--color-ink-70)" }}>
                            Destination URL
                        </p>
                        <p
                            className="mt-1 break-all font-medium"
                            style={{ color: "var(--color-ink)" }}
                        >
                            {qr.originalUrl}
                        </p>
                    </div>
                </div>
            </div>
        </article>
    );
}