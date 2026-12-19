#!/usr/bin/env node
// Previews the site locally: regenerates web/index.json, then serves web/ over HTTP.
//
// Usage: node scripts/serve.js [port]      (default port 8000)
//
// Node standard library only, so it needs nothing beyond Node. Stop it with Ctrl+C.
import { execFileSync } from "node:child_process";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(repo, "web");
const port = Number(process.argv[2] ?? 8000);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".pmtiles": "application/octet-stream",
};

execFileSync(process.execPath, [join(repo, "scripts", "gen-index.js")], { stdio: "inherit" });

const server = createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  let file = normalize(join(site, path));
  if (file !== site && !file.startsWith(site + sep)) return send(response, 403, "Forbidden");
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    await stat(file);
  } catch {
    return send(response, 404, "Not found");
  }
  response.writeHead(200, {
    "Content-Type": TYPES[extname(file)] ?? "application/octet-stream",
    "Cache-Control": "no-cache",
  });
  createReadStream(file).pipe(response);
});

function send(response, status, text) {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(text);
}

server.listen(port, () => console.log(`Serving web/ at http://localhost:${port}/ (Ctrl+C to stop)`));
