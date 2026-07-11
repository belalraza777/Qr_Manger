
import QRVisit from "@/lib/models/QRVisit";
import { getDeviceInfo, getGeoInfo } from "@/lib/visitor";

export async function trackVisit({ req, qrId }) {
  const [device, geo] = await Promise.all([
    Promise.resolve(getDeviceInfo(req)),
    getGeoInfo(req),
  ]);

  await QRVisit.create({
    qrId,
    ip: geo?.ip,

    geo: {
      country: geo?.country,
      countryCode: geo?.countryCode,
      region: geo?.region,
      city: geo?.city,
      timezone: geo?.timezone,
      latitude: geo?.latitude,
      longitude: geo?.longitude,
      isp: geo?.isp,
    },

    device,

    referer: req.headers.get("referer") || "",
  });
}