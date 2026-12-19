#!/usr/bin/env node
// The data step of scripts/check: checks every data file under <site-dir>/books and /movies.
// Usage: node scripts/check-data.js <site-dir>
// Schemas always come from the repo's web/schemas, so a fixture tree needs only data.
// Prints "<file>: <rule>: <detail>" per error and "warning: <file>: <rule>: <detail>" per warning;
// exits 1 on any error. Silent when the tree is clean.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";

const site = process.argv[2];
const SCHEMAS = join(import.meta.dirname, "..", "web", "schemas");

const ajv = new Ajv2020({ allErrors: true });
for (const name of readdirSync(SCHEMAS)) ajv.addSchema(JSON.parse(readFileSync(join(SCHEMAS, name), "utf8")));

let failed = false;
const error = (file, rule, detail) => {
  failed = true;
  console.error(`${file}: ${rule}: ${detail}`);
};
const warn = (file, rule, detail) => console.error(`warning: ${file}: ${rule}: ${detail}`);

function checkFile(file, schema) {
  let data;
  try {
    data = JSON.parse(readFileSync(join(site, file), "utf8"));
  } catch (err) {
    return error(file, "json", err.message);
  }
  const validate = ajv.getSchema(`${schema}.schema.json`);
  if (!validate(data)) {
    for (const e of validate.errors) error(file, "schema", `${e.instancePath || "/"} ${e.message}`);
    return; // the cross-field rules assume a schema-valid file
  }
  if ((schema === "book" || schema === "movie") && !Object.hasOwn(data.title, data.original_language)) {
    error(file, "title-language", `title has no entry for original_language "${data.original_language}"`);
  }
  if (schema === "location") {
    for (const [i, span] of data.spans.entries()) {
      if (compareDates(span.from, span.to) > 0) error(file, "span-order", `/spans/${i} from ${span.from} is after to ${span.to}`);
      for (const [j, other] of data.spans.entries()) {
        if (j > i && compareDates(span.from, other.to) < 0 && compareDates(other.from, span.to) < 0) {
          warn(file, "span-overlap", `/spans/${i} and /spans/${j} overlap`);
        }
      }
    }
    for (const axis of ["lat", "lon"]) {
      const value = data.place[axis];
      if (Number(value.toFixed(5)) !== value) warn(file, "coordinate-decimals", `/place/${axis} ${value} has more than 5 decimals`);
    }
  }
}

// Orders two schema-valid EDTF-subset dates at the coarser of their precisions; ".." is the open end.
// Returns < 0, 0 or > 0. The ~ ? % marks don't affect the order.
function compareDates(a, b) {
  if (a === ".." || b === "..") return a === b ? 0 : a === ".." ? 1 : -1;
  const [pa, pb] = [a, b].map((date) => {
    const [, minus, rest] = /^(-?)([^~?%]*)/.exec(date);
    const parts = rest.split("-").map(Number);
    if (minus) parts[0] = -parts[0];
    return parts;
  });
  for (let i = 0; i < Math.min(pa.length, pb.length); i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
}

const WORK_FILE = { books: "book.json", movies: "movie.json" };
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const list = (path) => readdirSync(join(site, path), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1));
const stray = (path) => error(path, "stray-file", "the layout allows no file or folder here");
const slug = (path, name) => SLUG.test(name) || error(path, "slug", `"${name}" is not lowercase ASCII, digits and single hyphens`);

for (const top of ["books", "movies"]) {
  if (!existsSync(join(site, top))) continue;
  for (const work of list(top)) {
    const workPath = `${top}/${work.name}`;
    if (!work.isDirectory()) { stray(workPath); continue; }
    slug(workPath, work.name);
    const entries = list(workPath);
    const characters = entries.filter((e) => e.isDirectory());
    for (const e of entries) {
      if (e.isDirectory()) continue;
      if (e.name === WORK_FILE[top]) checkFile(`${workPath}/${e.name}`, top === "books" ? "book" : "movie");
      else stray(`${workPath}/${e.name}`);
    }
    if (!entries.some((e) => e.name === WORK_FILE[top] && !e.isDirectory())) error(workPath, "work-file", `no ${WORK_FILE[top]}`);
    if (characters.length === 0) error(workPath, "work-characters", "no character folder");
    for (const character of characters) {
      const characterPath = `${workPath}/${character.name}`;
      slug(characterPath, character.name);
      let hasCharacterFile = false;
      let places = 0;
      for (const e of list(characterPath)) {
        const path = `${characterPath}/${e.name}`;
        if (e.isDirectory() || !e.name.endsWith(".json")) { stray(path); continue; }
        if (e.name === "character.json") {
          hasCharacterFile = true;
          checkFile(path, "character");
        } else {
          places++;
          slug(path, e.name.slice(0, -".json".length));
          checkFile(path, "location");
        }
      }
      if (!hasCharacterFile) error(characterPath, "character-file", "no character.json");
      if (places === 0) error(characterPath, "character-places", "no place file");
    }
  }
}

process.exit(failed ? 1 : 0);
