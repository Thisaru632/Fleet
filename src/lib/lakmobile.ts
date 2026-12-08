export const LAKMOBILE_BASE_URL = (
  process.env.LAKMOBILE_API_BASE_URL ||
  process.env.BOOKING_API_BASE_URL ||
  "https://senuportal.lakmobile.com"
).replace(/\/+$/, "");

export const LAKMOBILE_TENANT =
  process.env.LAKMOBILE_API_TENANT ||
  process.env.BOOKING_API_TENANT ||
  "vconnect";

const LAKMOBILE_USERNAME =
  process.env.LAKMOBILE_API_USER ||
  process.env.BOOKING_API_USER ||
  "vconnect-senu-ext-prod";

const LAKMOBILE_PASSWORD =
  process.env.LAKMOBILE_API_PASS ||
  process.env.BOOKING_API_PASS ||
  "YKExtprodKH8988!202897SAM";

const CACHED_AUTH_HEADER = `Basic ${Buffer.from(`${LAKMOBILE_USERNAME}:${LAKMOBILE_PASSWORD}`).toString("base64")}`;

export function getLakAuthHeader(): string {
  return CACHED_AUTH_HEADER;
}

export function getLakHeaders(): Record<string, string> {
  return {
    Authorization: CACHED_AUTH_HEADER,
    "customer-reference": LAKMOBILE_TENANT,
    Accept: "application/json",
  };
}
