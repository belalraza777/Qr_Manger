import { randomBytes } from "crypto";
import QRCode from "qrcode";
import QR from "@/lib/models/QR";
import QRVisit from "@/lib/models/QRVisit";
import { connectDb } from "@/lib/database/mongodb";

// Helper functions for QR code management.

const DEFAULT_CUSTOMIZATION = {
  width: 220,
  margin: 3,
  scale: 4,
  errorCorrectionLevel: "M",
  darkColor: "#010599",
  lightColor: "#ffbf60",
};

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
const ERROR_CORRECTION_LEVELS = new Set(["L", "M", "Q", "H"]);

function normalizeCustomization(input = {}) {
  const output = {
    ...DEFAULT_CUSTOMIZATION,
  };

  const width = Number(input?.width);
  if (Number.isFinite(width)) {
    output.width = Math.min(600, Math.max(120, Math.round(width)));
  }

  const margin = Number(input?.margin);
  if (Number.isFinite(margin)) {
    output.margin = Math.min(10, Math.max(0, Math.round(margin)));
  }

  const scale = Number(input?.scale);
  if (Number.isFinite(scale)) {
    output.scale = Math.min(12, Math.max(1, Math.round(scale)));
  }

  const level = String(input?.errorCorrectionLevel || "").toUpperCase();
  if (ERROR_CORRECTION_LEVELS.has(level)) {
    output.errorCorrectionLevel = level;
  }

  const darkColor = String(input?.darkColor || "").trim();
  if (HEX_COLOR_PATTERN.test(darkColor)) {
    output.darkColor = darkColor;
  }

  const lightColor = String(input?.lightColor || "").trim();
  if (HEX_COLOR_PATTERN.test(lightColor)) {
    output.lightColor = lightColor;
  }

  return output;
}

// Validate that a URL is HTTP or HTTPS.
function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (error) {
    return false;
  }
}

// Generate a short ID with collision retries.
async function generateUniqueShortId() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const shortId = randomBytes(4).toString("hex");
    const existing = await QR.findOne({ shortId }).lean();

    if (!existing) {
      return shortId;
    }
  }

  throw new Error("Unable to generate a unique short ID.");
}

// Build a short URL using a base URL when provided.
function buildQrUrl({ shortId, baseUrl }) {
  if (!baseUrl) {
    return `/r/${shortId}`;
  }

  try {
    return new URL(`/r/${shortId}`, baseUrl).toString();
  } catch (error) {
    return `/r/${shortId}`;
  }
}

// Create a QR entry for the authenticated user.
export async function createQR({ url, title = "", customization, userId, baseUrl = "" }) {
  await connectDb();

  if (!userId) {
    return Response.json(
      {
        statuscode: 401,
        success: false,
        data: null,
        message: "Not authenticated.",
      },
      { status: 401 }
    );
  }

  const originalUrl = String(url || "").trim();
  const safeTitle = String(title || "").trim();

  if (!isValidHttpUrl(originalUrl)) {
    return Response.json(
      {
        statuscode: 400,
        success: false,
        data: null,
        message: "Invalid URL.",
      },
      { status: 400 }
    );
  }

  const shortId = await generateUniqueShortId();
  const safeCustomization = normalizeCustomization(customization);
  const newQR = await QR.create({
    shortId,
    originalUrl,
    title: safeTitle,
    userId,
    customization: safeCustomization,
  });

  const qrUrl = buildQrUrl({ shortId: newQR.shortId, baseUrl });
  let qrImage = null;

  try {
    qrImage = await generateQrDataUrl(qrUrl, safeCustomization);
  } catch (error) {
    qrImage = null;
  }

  return Response.json({
    statuscode: 200,
    success: true,
    data: {
      qrId: newQR._id.toString(),
      shortId: newQR.shortId,
      qrUrl,
      qrImage,
      originalUrl: newQR.originalUrl,
      title: newQR.title,
      customization: safeCustomization,
    },
    message: "QR created.",
  });
}

// Load QR entries owned by the user.
export async function getUserQRs({ userId, baseUrl = "" }) {
  await connectDb();

  if (!userId) {
    return Response.json(
      {
        statuscode: 401,
        success: false,
        data: null,
        message: "Not authenticated.",
      },
      { status: 401 }
    );
  }

  const qrs = await QR.find({ userId }).sort({ createdAt: -1 }).lean();
  const data = await Promise.all(
    qrs.map(async (qr) => {
      const qrUrl = buildQrUrl({ shortId: qr.shortId, baseUrl });
      const safeCustomization = normalizeCustomization(qr.customization);
      let qrImage = null;

      try {
        qrImage = await generateQrDataUrl(qrUrl, safeCustomization);
      } catch (error) {
        qrImage = null;
      }

      return {
        qrId: qr._id.toString(),
        shortId: qr.shortId,
        qrUrl,
        qrImage,
        originalUrl: qr.originalUrl,
        title: qr.title,
        customization: safeCustomization,
        scanCount: qr.scanCount,
        isActive: qr.isActive,
        createdAt: qr.createdAt,
        updatedAt: qr.updatedAt,
      };
    })
  );

  return Response.json({
    statuscode: 200,
    success: true,
    data,
    message: "QR list loaded.",
  });
}

// Update a QR's destination URL and title.
export async function updateQR({ qrId, url, title = "", customization, userId, baseUrl = "" }) {
  await connectDb();

  if (!userId) {
    return Response.json(
      {
        statuscode: 401,
        success: false,
        data: null,
        message: "Not authenticated.",
      },
      { status: 401 }
    );
  }

  if (!qrId) {
    return Response.json(
      {
        statuscode: 400,
        success: false,
        data: null,
        message: "QR id is required.",
      },
      { status: 400 }
    );
  }

  const originalUrl = String(url || "").trim();
  const safeTitle = String(title || "").trim();

  if (!isValidHttpUrl(originalUrl)) {
    return Response.json(
      {
        statuscode: 400,
        success: false,
        data: null,
        message: "Invalid URL.",
      },
      { status: 400 }
    );
  }

  const safeCustomization = normalizeCustomization(customization);

  const updated = await QR.findOneAndUpdate(
    { _id: qrId, userId },
    { originalUrl, title: safeTitle, customization: safeCustomization },
    { new: true }
  ).lean();

  if (!updated) {
    return Response.json(
      {
        statuscode: 404,
        success: false,
        data: null,
        message: "QR not found.",
      },
      { status: 404 }
    );
  }

  return Response.json({
    statuscode: 200,
    success: true,
    data: {
      qrId: updated._id.toString(),
      shortId: updated.shortId,
      qrUrl: buildQrUrl({ shortId: updated.shortId, baseUrl }),
      originalUrl: updated.originalUrl,
      title: updated.title,
      customization: safeCustomization,
      scanCount: updated.scanCount,
      isActive: updated.isActive,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    },
    message: "QR updated.",
  });
}

// Remove a QR owned by the user.
export async function deleteQR({ qrId, userId }) {
  await connectDb();

  if (!userId) {
    return Response.json(
      {
        statuscode: 401,
        success: false,
        data: null,
        message: "Not authenticated.",
      },
      { status: 401 }
    );
  }

  if (!qrId) {
    return Response.json(
      {
        statuscode: 400,
        success: false,
        data: null,
        message: "QR id is required.",
      },
      { status: 400 }
    );
  }

  const deleted = await QR.findOneAndDelete({ _id: qrId, userId }).lean();

  if (!deleted) {
    return Response.json(
      {
        statuscode: 404,
        success: false,
        data: null,
        message: "QR not found.",
      },
      { status: 404 }
    );
  }

  return Response.json({
    statuscode: 200,
    success: true,
    data: null,
    message: "QR deleted.",
  });
}

// Generate a PNG data URL for a short link.
async function generateQrDataUrl(value, customization = DEFAULT_CUSTOMIZATION) {
  return QRCode.toDataURL(value, {
    width: Math.max(256, customization.width * 2),
    margin: customization.margin,
    errorCorrectionLevel: customization.errorCorrectionLevel,
    color: {
      dark: `${customization.darkColor}FF`,
      light: `${customization.lightColor}FF`,
    },
  });
}

/** Get analytics for a QR owned by the authenticated user. */
// export async function getAnalytics({ qrId, userId }) {
//   await connectDb();

//   if (!userId) {
//     return Response.json(
//       {
//         statuscode: 401,
//         success: false,
//         data: null,
//         message: "Not authenticated.",
//       },
//       { status: 401 }
//     );
//   }

//   const qr = await QR.findOne({
//     _id: qrId,
//     userId,
//   }).lean();

//   if (!qr) {
//     return Response.json(
//       {
//         statuscode: 404,
//         success: false,
//         data: null,
//         message: "QR not found.",
//       },
//       { status: 404 }
//     );
//   }

//   const visits = await QRVisit.find({ qrId: qr._id })
//     .sort({ createdAt: -1 })
//     .lean();

//   return Response.json({
//     statuscode: 200,
//     success: true,
//     data: {
//       qr: {
//         qrId: qr._id.toString(),
//         title: qr.title,
//         shortId: qr.shortId,
//         originalUrl: qr.originalUrl,
//         scanCount: qr.scanCount || 0,
//       },
//       visits,
//     },
//     message: "Analytics retrieved.",
//   });
// }



/**
 * Get analytics for a QR code.
 */
export async function getAnalytics({ qrId, userId, days = 30 }) {
  await connectDb();

  // Check login.
  if (!userId) {
    return Response.json(
      {
        statuscode: 401,
        success: false,
        data: null,
        message: "Not authenticated.",
      },
      { status: 401 }
    );
  }

  // Check QR ownership.
  const qr = await QR.findOne({ _id: qrId, userId }).lean();

  if (!qr) {
    return Response.json(
      {
        statuscode: 404,
        success: false,
        data: null,
        message: "QR not found.",
      },
      { status: 404 }
    );
  }

  // Allow only 7, 30, or 90 days.
  const safeDays = [7, 30, 90].includes(Number(days))
    ? Number(days)
    : 30;

  // Calculate the starting date.
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - safeDays);

  // Get visits within the selected period.
  const filter = {
    qrId: qr._id,
    createdAt: { $gte: startDate },
  };

  // Get all visits needed for the analytics.
  const visits = await QRVisit.find(filter).lean();

  // Calculate summary values.
  const totalScans = visits.length; // Total scans in the selected period.
  const uniqueVisitors = new Set( // Unique visitors in the selected period.
    visits.map((visit) => visit.ip).filter(Boolean)
  ).size;
  const bots = visits.filter((visit) => visit.device?.isBot).length; // Bot scans in the selected period.

  // Count scans for each day.
  const dailyCounts = {};

  for (const visit of visits) { // Count scans for each day.
    const date = visit.createdAt.toISOString().slice(0, 10);
    dailyCounts[date] = (dailyCounts[date] || 0) + 1;
  }

  const dailyScans = Object.entries(dailyCounts) // Daily scan counts.
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .map(([date, scans]) => ({ date, scans }));

  // Count scans by device type.
  const deviceCounts = {};

  for (const visit of visits) {
    const type = visit.device?.type || "unknown";
    deviceCounts[type] = (deviceCounts[type] || 0) + 1;
  }

  const devices = Object.entries(deviceCounts)
    .map(([type, scans]) => ({ type, scans }))
    .sort((a, b) => b.scans - a.scans);

  // Count scans by country.
  const countryCounts = {};

  for (const visit of visits) {
    const country = visit.geo?.country;

    if (country) {
      countryCounts[country] = (countryCounts[country] || 0) + 1;
    }
  }

  const countries = Object.entries(countryCounts)
    .map(([country, scans]) => ({ country, scans }))
    .sort((a, b) => b.scans - a.scans)
    .slice(0, 10);

  // Get the latest 20 visits for the activity list.
  const recentVisits = await QRVisit.find({ qrId: qr._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  // Return all analytics.
  return Response.json({
    statuscode: 200,
    success: true,
    data: {
      qr: {
        qrId: qr._id.toString(),
        title: qr.title,
        shortId: qr.shortId,
        originalUrl: qr.originalUrl,
        scanCount: qr.scanCount || 0,
      },
      summary: {
        totalScans,
        uniqueVisitors,
        bots,
        days: safeDays,
      },
      dailyScans,
      devices,
      countries,
      visits: recentVisits,
    },
    message: "Analytics retrieved.",
  });
}
