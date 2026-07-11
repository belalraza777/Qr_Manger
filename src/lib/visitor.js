// src/lib/visitor.js

import { UAParser } from "ua-parser-js";

/**
 * Extract the client's IP address.
 */
function getIp(req) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    ""
  );
}

/**
 * Extract device information from request headers.
 */
export function getDeviceInfo(req) {
  const userAgent = req.headers.get("user-agent") || "";
  const language = req.headers.get("accept-language") || "";

  const parser = new UAParser(userAgent);
  const result = parser.getResult();

  return {
    browser: result.browser.name || "",
    browserVersion: result.browser.version || "",

    os: result.os.name || "",
    osVersion: result.os.version || "",

    type: result.device.type?.toLowerCase() || "unknown",
    vendor: result.device.vendor || "",
    model: result.device.model || "",

    userAgent,
    language,

    isBot:
      /bot|crawl|crawler|spider|facebook|whatsapp|telegram|preview/i.test(
        userAgent
      ),
  };
}

/**
 * Fetch geolocation information using IPInfo.
 */
export async function getGeoInfo(req) {
  const ip = getIp(req);

  if (!ip) {
    return emptyGeo(ip);
  }

  try {
    const response = await fetch(
      `https://ipinfo.io/${ip}?token=6f03842d942a8a`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return emptyGeo(ip);
    }

    const data = await response.json();

    const [latitude, longitude] = data.loc
      ? data.loc.split(",").map(Number)
      : [null, null];

    return {
      ip,

      // IPInfo returns ISO country code (e.g. "IN")
      countryCode: data.country || "",

      // Optional: use another provider later if you need full country name
      country: "",

      region: data.region || "",
      city: data.city || "",

      timezone: data.timezone || "",

      latitude,
      longitude,

      isp: data.org || "",
    };
  } catch (error) {
    console.error("Geo lookup failed:", error);

    return emptyGeo(ip);
  }
}

/**
 * Return complete visitor information.
 */
export async function getVisitorInfo(req) {
  const [device, geo] = await Promise.all([
    Promise.resolve(getDeviceInfo(req)),
    getGeoInfo(req),
  ]);

  return {
    ip: geo.ip,

    geo: {
      country: geo.country,
      countryCode: geo.countryCode,
      region: geo.region,
      city: geo.city,
      timezone: geo.timezone,
      latitude: geo.latitude,
      longitude: geo.longitude,
      isp: geo.isp,
    },

    device,

    referer: req.headers.get("referer") || "",
  };
}

/**
 * Default empty geo object.
 */
function emptyGeo(ip = "") {
  return {
    ip,

    country: "",
    countryCode: "",

    region: "",
    city: "",

    timezone: "",

    latitude: null,
    longitude: null,

    isp: "",
  };
}