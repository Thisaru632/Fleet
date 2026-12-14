import crypto from "crypto";

export const DEFAULT_COMPANY_ID = "SENU";
export const SESSION_COOKIE_NAME = "fleet_session";

export interface SessionPayload {
  username: string;
  role: string;
  companyId: string;
  iat: number;
}

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || process.env.MONGODB_URI || "ysm-fleet-session-secret";
}

export function normalizeCompanyId(companyId?: string | null): string {
  const clean = String(companyId || "").trim().toUpperCase();
  return clean || DEFAULT_COMPANY_ID;
}

export function signSessionToken(payload: Omit<SessionPayload, "iat">): string {
  const fullPayload: SessionPayload = {
    username: String(payload.username || "").trim(),
    role: String(payload.role || "Driver").trim(),
    companyId: normalizeCompanyId(payload.companyId),
    iat: Date.now(),
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token?: string | null): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac("sha256", getSessionSecret()).update(encoded).digest("base64url");
  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    return {
      username: String(parsed.username || ""),
      role: String(parsed.role || "Driver"),
      companyId: normalizeCompanyId(parsed.companyId),
      iat: Number(parsed.iat || 0),
    };
  } catch {
    return null;
  }
}

function parseCookieHeader(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const k = part.slice(0, eqIdx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(eqIdx + 1).trim());
    }
  }
  return null;
}

export function getSessionFromRequest(request: Request): SessionPayload | null {
  const token = parseCookieHeader(request.headers.get("cookie"), SESSION_COOKIE_NAME);
  return verifySessionToken(token);
}

export function getCompanyIdFromRequest(request: Request): string {
  const session = getSessionFromRequest(request);
  return normalizeCompanyId(session?.companyId);
}

export function isMainFleetCompany(companyId?: string | null): boolean {
  return normalizeCompanyId(companyId) === DEFAULT_COMPANY_ID;
}

export function companyQuery(companyId?: string | null): Record<string, any> {
  const cid = normalizeCompanyId(companyId);
  if (cid === DEFAULT_COMPANY_ID) {
    return {
      $or: [
        { companyId: DEFAULT_COMPANY_ID },
        { companyId: { $exists: false } },
        { companyId: null },
        { companyId: "" },
      ],
    };
  }
  return { companyId: cid };
}

export function withCompanyFilter(baseQuery: Record<string, any>, companyId?: string | null): Record<string, any> {
  const cFilter = companyQuery(companyId);
  if (!baseQuery || Object.keys(baseQuery).length === 0) {
    return cFilter;
  }
  return { $and: [baseQuery, cFilter] };
}

export function scopedMetadataKey(baseKey: string, companyId?: string | null): string {
  const cid = normalizeCompanyId(companyId);
  return cid === DEFAULT_COMPANY_ID ? baseKey : `${baseKey}__${cid}`;
}
