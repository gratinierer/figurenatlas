// Seam 1: the check command on a data tree.
// Each test runs scripts/check on a site folder and asserts the exit code and the messages.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = join(REPO, "scripts", "check");

function check(site) {
  const { status, stdout, stderr } = spawnSync(CHECK, [site], { encoding: "utf8" });
  return { status, output: stdout + stderr };
}

// Writes a site folder from { path: data } (data objects become JSON, strings are written as is).
function writeTree(files) {
  const root = mkdtempSync(join(tmpdir(), "figurenatlas-seam1-"));
  for (const [path, data] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n");
  }
  return root;
}

const WORK = "books/die-blechtrommel";
const CHARACTER = `${WORK}/oskar-matzerath`;
const VALID = {
  [`${WORK}/book.json`]: {
    title: { de: "Die Blechtrommel", en: "The Tin Drum" },
    original_language: "de",
    authors: [{ name: "Günter Grass" }],
    published: "1959",
  },
  [`${CHARACTER}/character.json`]: { name: { de: "Oskar Matzerath" } },
  [`${CHARACTER}/danzig.json`]: {
    place: { name: { de: "Danzig" }, lat: 54.352, lon: 18.6466 },
    spans: [{ from: "1924", to: "1945~" }],
  },
  "movies/die-blechtrommel/movie.json": {
    title: { de: "Die Blechtrommel" },
    original_language: "de",
    directors: [{ name: "Volker Schlöndorff" }],
    released: "1979",
  },
  "movies/die-blechtrommel/oskar-matzerath/character.json": { name: { de: "Oskar Matzerath" } },
  "movies/die-blechtrommel/oskar-matzerath/danzig.json": {
    place: { name: { de: "Danzig" }, lat: 54.352, lon: 18.6466 },
    spans: [{ from: "1924", to: ".." }],
  },
};

// Runs the check on VALID with some files changed (undefined removes a file).
function checkWith(changes) {
  const files = { ...VALID, ...changes };
  for (const [path, data] of Object.entries(changes)) if (data === undefined) delete files[path];
  return check(writeTree(files));
}

// Asserts a failing run whose output names the file and the rule on one line.
function assertFails({ status, output }, file, rule) {
  assert.notEqual(status, 0, output);
  assert.ok(output.split("\n").some((line) => line.startsWith(`${file}: ${rule}:`)), output);
}

test("the real tree passes silently", () => {
  assert.deepEqual(check(join(REPO, "web")), { status: 0, output: "" });
});

test("a valid fixture tree passes silently", () => {
  assert.deepEqual(checkWith({}), { status: 0, output: "" });
});

test("a schema violation fails, for each of the four file types", () => {
  const broken = {
    [`${WORK}/book.json`]: { ...VALID[`${WORK}/book.json`], published: "1959-13" },
    "movies/die-blechtrommel/movie.json": { ...VALID["movies/die-blechtrommel/movie.json"], directors: [] },
    [`${CHARACTER}/character.json`]: { name: {} },
    [`${CHARACTER}/danzig.json`]: { place: { name: { de: "Danzig" }, lat: 91, lon: 18 }, spans: [{ from: "1924", to: ".." }] },
  };
  for (const [file, data] of Object.entries(broken)) assertFails(checkWith({ [file]: data }), file, "schema");
});

test("a title without its original language fails", () => {
  const book = { ...VALID[`${WORK}/book.json`], title: { en: "The Tin Drum" } };
  assertFails(checkWith({ [`${WORK}/book.json`]: book }), `${WORK}/book.json`, "title-language");
});

test("a span whose from is after its to fails, also at mixed precision", () => {
  const file = `${CHARACTER}/danzig.json`;
  const place = VALID[file].place;
  for (const span of [
    { from: "1945", to: "1924" },
    { from: "1945-06", to: "1944" },
    { from: "1945~", to: "1944-12-31?" },
    { from: "-0700", to: "-0750" },
  ]) {
    assertFails(checkWith({ [file]: { place, spans: [span] } }), file, "span-order");
  }
});

test("spans equal at the coarser precision, and open ends, pass", () => {
  const file = `${CHARACTER}/danzig.json`;
  const place = VALID[file].place;
  const spans = [
    { from: "1945-06", to: "1945" },
    { from: "1945", to: "1945-01-01" },
    { from: "-0750", to: "0100" },
    { from: "2000", to: ".." },
  ];
  for (const span of spans) assert.deepEqual(checkWith({ [file]: { place, spans: [span] } }), { status: 0, output: "" });
});

test("a work without characters fails, and so does one without its work file", () => {
  assertFails(
    checkWith({ [`${CHARACTER}/character.json`]: undefined, [`${CHARACTER}/danzig.json`]: undefined }),
    WORK, "work-characters",
  );
  assertFails(checkWith({ "movies/die-blechtrommel/movie.json": undefined }), "movies/die-blechtrommel", "work-file");
});

test("a character without places fails, and so does one without character.json", () => {
  assertFails(checkWith({ [`${CHARACTER}/danzig.json`]: undefined }), CHARACTER, "character-places");
  assertFails(checkWith({ [`${CHARACTER}/character.json`]: undefined }), CHARACTER, "character-file");
});

test("a folder or file name that isn't a slug fails", () => {
  const place = VALID[`${CHARACTER}/danzig.json`];
  assertFails(checkWith({ [`${CHARACTER}/Danzig.json`]: place }), `${CHARACTER}/Danzig.json`, "slug");
  assertFails(
    checkWith({ "movies/die-blechtrommel/oskar_matzerath/character.json": { name: { de: "Oskar" } } }),
    "movies/die-blechtrommel/oskar_matzerath", "slug",
  );
  assertFails(
    checkWith({ "books/düsseldorf--x/book.json": VALID[`${WORK}/book.json`] }),
    "books/düsseldorf--x", "slug",
  );
});

test("a stray file where the layout allows none fails", () => {
  for (const file of ["books/notes.json", `${WORK}/movie.json`, `${WORK}/README.md`, `${CHARACTER}/danzig.txt`, `${CHARACTER}/old/danzig.json`]) {
    const path = file.endsWith("/old/danzig.json") ? `${CHARACTER}/old` : file;
    assertFails(checkWith({ [file]: "x" }), path, "stray-file");
  }
});

test("schemas, the page, the loader and the generated index are not data", () => {
  const notData = { "schemas/book.schema.json": "{}", "index.html": "<p>", "loader.js": "", "index.json": "{}", "vendor/x/y.mjs": "" };
  assert.deepEqual(checkWith(notData), { status: 0, output: "" });
});

// Asserts a passing run that printed the warning for the file.
function assertWarns({ status, output }, file, rule) {
  assert.equal(status, 0, output);
  assert.ok(output.split("\n").some((line) => line.startsWith(`warning: ${file}: ${rule}:`)), output);
}

test("more than 5 coordinate decimals pass with a warning", () => {
  const file = `${CHARACTER}/danzig.json`;
  const place = { name: { de: "Danzig" }, lat: 54.352011, lon: 18.6466 };
  assertWarns(checkWith({ [file]: { ...VALID[file], place } }), file, "coordinate-decimals");
});

test("overlapping spans in one file pass with a warning", () => {
  const file = `${CHARACTER}/danzig.json`;
  const spans = [{ from: "1924", to: "1939" }, { from: "1938-06", to: ".." }];
  assertWarns(checkWith({ [file]: { ...VALID[file], spans } }), file, "span-overlap");
});

test("spans that only touch don't warn", () => {
  const file = `${CHARACTER}/danzig.json`;
  const spans = [{ from: "1924", to: "1939" }, { from: "1939", to: "1945~" }, { from: "1950", to: ".." }];
  assert.deepEqual(checkWith({ [file]: { ...VALID[file], spans } }), { status: 0, output: "" });
});
