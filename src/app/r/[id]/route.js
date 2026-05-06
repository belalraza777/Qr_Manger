import { NextResponse } from "next/server";
import { connectDb } from "@/lib/mongodb";
import QR from "@/lib/models/QR";

// Resolve short id and redirect using a route handler.
export async function GET(_req, { params }) {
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
    { shortId: id, isActive: true },
    { $inc: { scanCount: 1 } },
    { new: true }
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

  return NextResponse.redirect(qr.originalUrl, { status: 307 });
}
