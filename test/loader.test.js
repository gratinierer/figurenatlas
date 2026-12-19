// Seam 2: the index generator plus the loader on a fixture tree.
// The generator runs as the deploy job runs it; the loader runs under Node
// with fetch reading files from the fixture tree.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { loadData } from "../web/loader.js";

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

  const { works } = await loadData("");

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
