// Loads the data tree the generated index lists and assembles works -> characters -> places.
// IDs come from the paths. No map dependency, so it runs under Node as well.

const SLUG = "[a-z0-9]+(?:-[a-z0-9]+)*";
const WORK_FILE = new RegExp(`^(books/${SLUG})/book\\.json$|^(movies/${SLUG})/movie\\.json$`);
const CHARACTER_FILE = new RegExp(`^((?:books|movies)/${SLUG})/(${SLUG})/(${SLUG})\\.json$`);

async function getJson(url) {
  const response = await fetch(url, { cache: "no-cache" }); // revalidate, so a fresh deploy shows up
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

// Fetches base + "index.json", then every listed file that matches the data layout.
// Paths outside the layout (including "..", absolute URLs) are never fetched.
// Returns { works, problems }. Problems are text lines naming the file; the load never throws for them.
export async function loadData(base = "./") {
  const { files } = await getJson(base + "index.json");
  const problems = [];
  const paths = files.filter((path) => {
    if (WORK_FILE.test(path) || CHARACTER_FILE.test(path)) return true;
    problems.push(`ignored, not in the data layout: ${path}`);
    return false;
  });
  const loaded = await Promise.all(paths.map(async (path) => {
    try {
      return [[path, await getJson(base + path)]];
    } catch (error) {
      problems.push(`could not load ${path} (${error.message}), skipped`);
      return [];
    }
  }));
  return { works: assemble(loaded.flat(), problems), problems };
}

// Works and characters whose own file is missing are reported and left out, so every
// returned work and character has its data.
function assemble(loaded, problems) {
  const works = new Map();
  const work = (id) => works.get(id) ?? works.set(id, { id, characters: new Map() }).get(id);
  for (const [path, data] of loaded) {
    const workMatch = WORK_FILE.exec(path);
    if (workMatch) {
      Object.assign(work(workMatch[1] ?? workMatch[2]), { kind: path.endsWith("/book.json") ? "book" : "movie", data });
      continue;
    }
    const [, workId, characterSlug, fileSlug] = CHARACTER_FILE.exec(path);
    const characters = work(workId).characters;
    const characterId = `${workId}/${characterSlug}`;
    const character = characters.get(characterId)
      ?? characters.set(characterId, { id: characterId, places: [] }).get(characterId);
    if (fileSlug === "character") character.data = data;
    else character.places.push({ id: `${characterId}/${fileSlug}`, data });
  }
  const complete = (missing) => ({ id, data }) => {
    if (!data) problems.push(`${missing}, left out: ${id}`);
    return Boolean(data);
  };
  return [...works.values()].filter(complete("work without its work file")).map(({ id, kind, data, characters }) => ({
    id, kind, data,
    characters: [...characters.values()].filter(complete("character without character.json"))
      .map(({ id, data, places }) => ({ id, data, places })),
  }));
}

// Picks from a language map: the UI language tag (e.g. pt-BR), its primary subtag (pt), then en,
// then the work's original language, then the first entry.
export function pickText(text, language, originalLanguage) {
  const primary = String(language).split("-")[0];
  return text[language] ?? text[primary] ?? text.en ?? text[originalLanguage] ?? Object.values(text)[0];
}

// Turns an EDTF-subset date (-?YYYY[-MM[-DD]] plus ~ ? or %) into text at its written precision:
// ~ approximate -> "c. 1945", ? uncertain -> "1952?", % both -> "c. 1952?", signed year -> "750 BCE".
// Anything else is returned as written, so one bad file can't stop the page.
export function formatDate(date) {
  const match = /^(-?)(\d{4})((?:-\d{2}){0,2})([~?%]?)$/.exec(date);
  if (!match) return String(date);
  const [, minus, year, rest, mark] = match;
  const text = minus ? `${Number(year)}${rest} BCE` : year + rest;
  return (mark === "~" || mark === "%" ? "c. " : "") + text + (mark === "?" || mark === "%" ? "?" : "");
}

// Turns a span into "from – to"; ".." as `to` is an open or unknown end.
export function formatSpan({ from, to }) {
  return `${formatDate(from)} – ${to === ".." ? "…" : formatDate(to)}`;
}
