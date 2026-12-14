const configured = process.env.SITE_URL?.trim();
const isProduction = process.env.NODE_ENV === "production";

if (!configured && isProduction) {
  throw new Error(
    "SITE_URL is required for a production build. Set it to the public HTTPS origin, for example SITE_URL=https://www.preshak.com.np.",
  );
}

export const siteUrl = new URL(configured || "http://localhost:3000");

if (
  !["https:", "http:"].includes(siteUrl.protocol) ||
  siteUrl.username ||
  siteUrl.password
) {
  throw new Error("SITE_URL must be an HTTP(S) origin without credentials.");
}

export function absoluteUrl(pathname = "/") {
  return new URL(pathname, siteUrl).href;
}
