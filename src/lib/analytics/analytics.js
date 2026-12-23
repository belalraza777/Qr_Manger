
import QRVisit from "@/lib/models/QRVisit";
import { getDeviceInfo, getGeoInfo } from "@/lib/analytics/visitor";

export async function trackVisit({ req, qrId }) {
  const [device, geo] = await Promise.all([
    getDeviceInfo(req),
    getGeoInfo(req),
  ]);

  await QRVisit.create({
    qrId,
    ip: geo?.ip || "",
    geo: {
      country: geo?.country || "",
      countryCode: geo?.countryCode || "",
      region: geo?.region || "",
      city: geo?.city || "",
      timezone: geo?.timezone || "",
      latitude: geo?.latitude ?? null,
      longitude: geo?.longitude ?? null,
      isp: geo?.isp || "",
    },
    device,
    referer: req.headers.get("referer") || "",
  });
}