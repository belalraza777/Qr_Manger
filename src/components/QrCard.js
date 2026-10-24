"use client";

import { useQRCode } from "next-qrcode";
import {
    FaChartLine,
    FaDownload,
    FaEdit,
    FaEye,
    FaTrashAlt,
} from "react-icons/fa";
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
        <article className="theme-card rounded-3xl p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                {/* QR preview */}
                {qr.qrUrl ? (
                    <div className="shrink-0 self-center rounded-2xl border border-[rgba(26,26,31,0.08)] bg-[rgba(150,226,255,0.3)] p-3">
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

                        {/* Hidden high-resolution canvas used for PNG download */}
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
                    </div>
                ) : null}

                {/* Details */}
                <div className="min-w-0 flex-1 space-y-4">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-3">
                            <h3
                                className="text-lg font-semibold"
                                style={{ color: "var(--color-ink)" }}
                            >
                                {qr.title || "Untitled"}
                            </h3>

                            <span className="theme-pill inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
                                <FaEye className="h-3.5 w-3.5" />
                                {qr.scanCount || 0} scans
                            </span>
                        </div>

                        <a
                            className="block break-all text-sm font-semibold underline underline-offset-4"
                            style={{ color: "var(--color-ink)" }}
                            href={qr.qrUrl}
                            target="_blank"
                            rel="noreferrer"
                        >
                            {qr.qrUrl}
                        </a>
                    </div>

                    <div
                        className="space-y-1 text-sm"
                        style={{ color: "var(--color-ink-70)" }}
                    >
                        <p className="break-all">Points to {qr.originalUrl}</p>
                        <p>
                            Created {new Date(qr.createdAt).toLocaleDateString()}
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href={`/dashboard/analytics/${qr.qrId}`}
                            className="btn btn-primary btn-sm"
                        >
                            <FaChartLine className="h-3.5 w-3.5" />
                            Analytics
                        </Link>

                        {qr.qrUrl ? (
                            <button
                                className="btn btn-secondary btn-sm"
                                type="button"
                                onClick={downloadCanvasQr}
                            >
                                <FaDownload className="h-3.5 w-3.5" />
                                Download
                            </button>
                        ) : null}

                        <button
                            className="btn btn-secondary btn-sm"
                            type="button"
                            onClick={() => onEdit(qr)}
                        >
                            <FaEdit className="h-3.5 w-3.5" />
                            Edit
                        </button>

                        <button
                            className="btn btn-danger btn-sm sm:ml-auto"
                            type="button"
                            onClick={() => onDelete(qr.qrId)}
                        >
                            <FaTrashAlt className="h-3.5 w-3.5" />
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}