
import { UAParser } from "ua-parser-js";

// Get the visitor IP from the request headers.
function getIp(req) {
  const forwardedFor = req.headers.get("x-forwarded-for");

  return (
    forwardedFor?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    ""
  );
}

// Local and private IP addresses cannot be geolocated publicly.
function isLocalIp(ip) {
  const value = ip.toLowerCase().replace(/^::ffff:/, "");

  return (
    !value ||
    value === "::1" ||
    value === "127.0.0.1" ||
    value.startsWith("127.") ||
    value.startsWith("10.") ||
    value.startsWith("192.168.") ||
    value.startsWith("169.254.") ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(value) ||
    value.startsWith("fc") ||
    value.startsWith("fd") ||
    value.startsWith("fe80:")
  );
}

// Return empty location data when the IP cannot be geolocated.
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


// Detect browser, operating system, and device type.
export function getDeviceInfo(req) {
  const userAgent = req.headers.get("user-agent") || "";
  const language = req.headers.get("accept-language") || "";

  const result = new UAParser(userAgent).getResult();

  const isBot =
    /bot|crawl|crawler|spider|facebook|whatsapp|telegram|preview/i.test(
      userAgent
    );

  return {
    browser: result.browser.name || "",
    browserVersion: result.browser.version || "",

    os: result.os.name || "",
    osVersion: result.os.version || "",

    // Desktop browsers often have no device.type from UAParser.
    type: isBot
      ? "bot"
      : result.device.type?.toLowerCase() || "desktop",

    vendor: result.device.vendor || "",
    model: result.device.model || "",

    userAgent,
    language,
    isBot,
  };
}


// Fetch location data from IPInfo.
export async function getGeoInfo(req) {
  const ip = getIp(req);

  if (isLocalIp(ip)) {
    return emptyGeo(ip);
  }

  const token = process.env.IPINFO_TOKEN;

  if (!token) {
    console.error("IPINFO_TOKEN is not configured.");
    return emptyGeo(ip);
  }

  try {
    const response = await fetch(
      `https://ipinfo.io/${encodeURIComponent(ip)}?token=${token}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      console.error("IPInfo request failed:", response.status);
      return emptyGeo(ip);
    }

    const data = await response.json();
    const countryCode = data.country || "";

    const [latitude, longitude] = data.loc
      ? data.loc.split(",").map(Number)
      : [null, null];

    const country = countryCode
      ? new Intl.DisplayNames(["en"], { type: "region" }).of(countryCode)
      : "";

    return {
      ip,
      country: country || countryCode,
      countryCode,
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

// Collect all visitor information.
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
