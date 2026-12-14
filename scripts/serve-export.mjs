// Serves the static export in out/ for local previews and `npm run start`.
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
const port = Number(process.env.PORT ?? 3000);

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

async function resolveFile(pathname) {
  let clean;
  try {
    clean = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  clean = path
    .normalize(clean)
    .replace(/^[/\\]+/, "")
    .replace(/[/\\]+$/, "")
    .replace(/^(\.\.[/\\])+/, "");

  const candidates = [
    path.join(root, clean),
    path.join(root, `${clean}.html`),
    path.join(root, clean, "index.html"),
  ];

  for (const candidate of candidates) {
    if (candidate !== root && !candidate.startsWith(root + path.sep)) continue;
    try {
      if ((await stat(candidate)).isFile()) return candidate;
    } catch {
      // Try the next candidate.
    }
  }
  return null;
}

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end("Method Not Allowed");
    return;
  }

  const url = new URL(request.url ?? "/", `http://localhost:${port}`);
  let file = await resolveFile(url.pathname);
  let status = 200;

  if (!file) {
    file = path.join(root, "404.html");
    status = 404;
  }

  response.writeHead(status, {
    "Content-Type":
      contentTypes[path.extname(file).toLowerCase()] ?? "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  });

  if (request.method === "HEAD") {
    response.end();
    return;
  }

  createReadStream(file)
    .on("error", () => response.end())
    .pipe(response);
});

server.listen(port, () => {
  console.log(`Serving out/ at http://localhost:${port}`);
});
