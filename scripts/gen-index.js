#!/usr/bin/env node
// Writes the site's index.json: a sorted list of every data file under books/ and movies/.
// Usage: node scripts/gen-index.js [site-dir]   (default: web)
// Standard library only, because the deploy job runs it without installing anything.
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const site = process.argv[2] ?? join(import.meta.dirname, "..", "web");

const files = ["books", "movies"]
  .filter((top) => existsSync(join(site, top)))
  .flatMap((top) => readdirSync(join(site, top), { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
  .map((entry) => relative(site, join(entry.parentPath, entry.name)).split(sep).join("/"))
  .sort();

writeFileSync(join(site, "index.json"), JSON.stringify({ files }, null, 2) + "\n");
