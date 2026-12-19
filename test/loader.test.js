// Seam 2: the index generator plus the loader on a fixture tree.
// The generator runs as the deploy job runs it; the loader runs under Node
// with fetch reading files from the fixture tree.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { formatDate, formatSpan, loadData, pickText } from "../web/loader.js";

const GENERATOR = join(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "gen-index.js");

function writeTree(files) {
  const root = mkdtempSync(join(tmpdir(), "figurenatlas-seam2-"));
  for (const [path, data] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), JSON.stringify(data, null, 2) + "\n");
  }
  return root;
}

// fetch that serves the fixture tree as if it were the site root.
function fetchFrom(root) {
  return async (url) => {
    try {
      const body = readFileSync(join(root, url));
      return new Response(body, { status: 200 });
    } catch {
      return new Response("", { status: 404 });
    }
  };
}

const book = { title: { de: "Die Blechtrommel" }, original_language: "de" };
const oskar = { name: { de: "Oskar Matzerath" } };
const danzig = {
  place: { name: { de: "Danzig" }, lat: 54.352, lon: 18.6466 },
  spans: [{ from: "1924", to: "1945~" }],
};
const duesseldorf = {
  place: { name: { de: "Düsseldorf" }, lat: 51.2277, lon: 6.7735 },
  spans: [{ from: "1945~", to: "1952~" }],
};
const movie = { title: { de: "Die Blechtrommel" }, original_language: "de" };
const oskarFilm = { name: { de: "Oskar Matzerath" } };
const danzigFilm = {
  place: { name: { de: "Danzig" }, lat: 54.352, lon: 18.6466 },
  spans: [{ from: "1924", to: ".." }],
};

const FIXTURE = {
  "books/die-blechtrommel/book.json": book,
  "books/die-blechtrommel/oskar-matzerath/character.json": oskar,
  "books/die-blechtrommel/oskar-matzerath/duesseldorf.json": duesseldorf,
  "books/die-blechtrommel/oskar-matzerath/danzig.json": danzig,
  "movies/die-blechtrommel/movie.json": movie,
  "movies/die-blechtrommel/oskar-matzerath/character.json": oskarFilm,
  "movies/die-blechtrommel/oskar-matzerath/danzig.json": danzigFilm,
};

test("the generator writes a sorted index of the data files, the same bytes every run", () => {
  const root = writeTree(FIXTURE);
  execFileSync(process.execPath, [GENERATOR, root]);
  const first = readFileSync(join(root, "index.json"), "utf8");
  execFileSync(process.execPath, [GENERATOR, root]);
  assert.equal(readFileSync(join(root, "index.json"), "utf8"), first);
  assert.equal(
    first,
    `{
  "files": [
    "books/die-blechtrommel/book.json",
    "books/die-blechtrommel/oskar-matzerath/character.json",
    "books/die-blechtrommel/oskar-matzerath/danzig.json",
    "books/die-blechtrommel/oskar-matzerath/duesseldorf.json",
    "movies/die-blechtrommel/movie.json",
    "movies/die-blechtrommel/oskar-matzerath/character.json",
    "movies/die-blechtrommel/oskar-matzerath/danzig.json"
  ]
}
`,
  );
});

test("the loader assembles works, characters and places with IDs from their paths", async (t) => {
  const root = writeTree(FIXTURE);
  execFileSync(process.execPath, [GENERATOR, root]);
  t.mock.method(globalThis, "fetch", fetchFrom(root));

  const { works, problems } = await loadData("");

  assert.deepEqual(problems, []);
  assert.deepEqual(works, [
    {
      id: "books/die-blechtrommel",
      kind: "book",
      data: book,
      characters: [
        {
          id: "books/die-blechtrommel/oskar-matzerath",
          data: oskar,
          places: [
            { id: "books/die-blechtrommel/oskar-matzerath/danzig", data: danzig },
            { id: "books/die-blechtrommel/oskar-matzerath/duesseldorf", data: duesseldorf },
          ],
        },
      ],
    },
    {
      id: "movies/die-blechtrommel",
      kind: "movie",
      data: movie,
      characters: [
        {
          id: "movies/die-blechtrommel/oskar-matzerath",
          data: oskarFilm,
          places: [{ id: "movies/die-blechtrommel/oskar-matzerath/danzig", data: danzigFilm }],
        },
      ],
    },
  ]);
});

test("text is picked in the UI language, then en, then the work's original language, then the first entry", () => {
  const title = { de: "Die Blechtrommel", en: "The Tin Drum", fr: "Le Tambour" };
  assert.equal(pickText(title, "fr", "de"), "Le Tambour");
  assert.equal(pickText(title, "pl", "de"), "The Tin Drum");
  assert.equal(pickText({ de: "Erzähler", it: "Narratore" }, "pl", "it"), "Narratore");
  assert.equal(pickText({ de: "Oskar Matzerath" }, "pl", "it"), "Oskar Matzerath");
});

test("a regional UI language picks its own entry first, then its primary language", () => {
  const title = { "pt-BR": "O Tambor (BR)", pt: "O Tambor", en: "The Tin Drum" };
  assert.equal(pickText(title, "pt-BR", "de"), "O Tambor (BR)");
  assert.equal(pickText(title, "pt-PT", "de"), "O Tambor");
  assert.equal(pickText({ de: "Die Blechtrommel", en: "The Tin Drum" }, "de-AT", "de"), "Die Blechtrommel");
});

test("a date reads at its written precision, marking approximate, uncertain, both and BCE", () => {
  assert.equal(formatDate("1924"), "1924");
  assert.equal(formatDate("1945-06"), "1945-06");
  assert.equal(formatDate("1945-06-12"), "1945-06-12");
  assert.equal(formatDate("1945~"), "c. 1945");
  assert.equal(formatDate("1952?"), "1952?");
  assert.equal(formatDate("1952%"), "c. 1952?");
  assert.equal(formatDate("-0750"), "750 BCE");
  assert.equal(formatDate("-0044-03-15~"), "c. 44-03-15 BCE");
});

test("a span reads from-to, with an open end shown as an ellipsis", () => {
  assert.equal(formatSpan({ from: "1924", to: "1945~" }), "1924 – c. 1945");
  assert.equal(formatSpan({ from: "1945~", to: "1952~" }), "c. 1945 – c. 1952");
  assert.equal(formatSpan({ from: "1924", to: ".." }), "1924 – …");
});

test("a date outside the notation is shown as written", () => {
  assert.equal(formatDate("spring 1945"), "spring 1945");
});

test("a listed file deleted after indexing is reported and the rest still loads", async (t) => {
  const root = writeTree(FIXTURE);
  execFileSync(process.execPath, [GENERATOR, root]);
  rmSync(join(root, "books/die-blechtrommel/oskar-matzerath/danzig.json"));
  t.mock.method(globalThis, "fetch", fetchFrom(root));

  const { works, problems } = await loadData("");

  assert.equal(problems.length, 1);
  assert.match(problems[0], /books\/die-blechtrommel\/oskar-matzerath\/danzig\.json/);
  assert.deepEqual(works[0].characters[0].places.map((place) => place.id),
    ["books/die-blechtrommel/oskar-matzerath/duesseldorf"]);
  assert.equal(works[1].characters[0].places.length, 1);
});

test("a listed path outside the data layout is reported and never fetched", async (t) => {
  const root = writeTree({ ...FIXTURE, "books/die-blechtrommel/oskar-matzerath/old/danzig.json": danzig });
  execFileSync(process.execPath, [GENERATOR, root]);
  const index = JSON.parse(readFileSync(join(root, "index.json"), "utf8"));
  index.files.push("../secret.json", "https://elsewhere.example/books/x/book.json");
  writeFileSync(join(root, "index.json"), JSON.stringify(index));
  const fetch = t.mock.method(globalThis, "fetch", fetchFrom(root));

  const { works, problems } = await loadData("");

  assert.deepEqual(problems.sort(), [
    "ignored, not in the data layout: ../secret.json",
    "ignored, not in the data layout: books/die-blechtrommel/oskar-matzerath/old/danzig.json",
    "ignored, not in the data layout: https://elsewhere.example/books/x/book.json",
  ]);
  assert.equal(fetch.mock.callCount(), 1 + Object.keys(FIXTURE).length);
  assert.equal(works.length, 2);
});

test("a work without its work file is reported and left out", async (t) => {
  const { "movies/die-blechtrommel/movie.json": _, ...tree } = FIXTURE;
  const root = writeTree(tree);
  execFileSync(process.execPath, [GENERATOR, root]);
  t.mock.method(globalThis, "fetch", fetchFrom(root));

  const { works, problems } = await loadData("");

  assert.deepEqual(problems, ["work without its work file, left out: movies/die-blechtrommel"]);
  assert.deepEqual(works.map((work) => work.id), ["books/die-blechtrommel"]);
});

test("a character without character.json is reported and left out", async (t) => {
  const { "movies/die-blechtrommel/oskar-matzerath/character.json": _, ...tree } = FIXTURE;
  const root = writeTree(tree);
  execFileSync(process.execPath, [GENERATOR, root]);
  t.mock.method(globalThis, "fetch", fetchFrom(root));

  const { works, problems } = await loadData("");

  assert.deepEqual(problems, [
    "character without character.json, left out: movies/die-blechtrommel/oskar-matzerath",
  ]);
  assert.deepEqual(works.map((work) => [work.id, work.characters.length]),
    [["books/die-blechtrommel", 1], ["movies/die-blechtrommel", 0]]);
});
