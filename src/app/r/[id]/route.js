import { NextResponse } from "next/server";

import { connectDb } from "@/lib/database/mongodb";
import QR from "@/lib/models/QR";

import emitter from "@/events/emitter";
import "@/events/analytics.listener"; // Register listener once

// Resolve short id and redirect
export async function GET(req, { params }) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json(
      {
        statuscode: 404,
        success: false,
        data: null,
        message: "QR not found.",
      },
      { status: 404 }
    );
  }

  await connectDb();

  const qr = await QR.findOneAndUpdate(
    {
      shortId: id,
      isActive: true,
    },
    {
      $inc: { scanCount: 1 },
    },
    {
      new: true,
    }
  ).lean();

  if (!qr?.originalUrl) {
    return NextResponse.json(
      {
        statuscode: 404,
        success: false,
        data: null,
        message: "QR not found.",
      },
      { status: 404 }
    );
  }

  // Fire analytics event (non-blocking)
  emitter.emit("qr:visited", {
    req,
    qrId: qr._id,
  });

  return NextResponse.redirect(qr.originalUrl, {
    status: 307,
  });
}