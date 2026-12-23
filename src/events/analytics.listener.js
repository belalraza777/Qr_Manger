import emitter from "./emitter";
import { trackVisit } from "@/lib/analytics/analytics";

emitter.on("qr:visited", async ({ req, qrId }) => {
  try {
    await trackVisit({ req, qrId });
    console.log("QR analytics saved:", qrId.toString());
  } catch (error) {
    console.error("QR analytics save failed:", error);
  }
});