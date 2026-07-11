import emitter from "./emitter";
import { trackVisit } from "@/lib/analytics";

/**
 * Listen for QR scan events and save analytics.
 */
emitter.on("qr:visited", async ({ req, qrId }) => {
  try {
    await trackVisit({ req, qrId });
  } catch (error) {
    console.error("QR analytics error:", error);
  }
});