import emitter from "./emitter";
import { trackVisit } from "@/lib/analytics/analytics";
import QR from "@/lib/models/QR";

emitter.on("qr:visited", ({ req, qrId }) => {
  void QR.updateOne({ _id: qrId }, { $inc: { scanCount: 1 } })
    .exec()
    .catch((error) => {
      console.error("QR scan count update failed:", error);
    });

  void trackVisit({ req, qrId })
    .then(() => {
      console.log("QR analytics saved:", qrId.toString());
    })
    .catch((error) => {
      console.error("QR analytics save failed:", error);
    });
});