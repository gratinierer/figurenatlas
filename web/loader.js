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
export async function loadData(base = "./") {
  const { files } = await getJson(base + "index.json");
  const paths = files.filter((path) => WORK_FILE.test(path) || CHARACTER_FILE.test(path));
  const loaded = await Promise.all(paths.map(async (path) => [path, await getJson(base + path)]));
  return { works: assemble(loaded) };
}

function assemble(loaded) {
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
  return [...works.values()].map(({ id, kind, data, characters }) => ({
    id, kind, data, characters: [...characters.values()].map(({ id, data, places }) => ({ id, data, places })),
  }));
}
