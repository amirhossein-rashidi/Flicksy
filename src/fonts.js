// The optional app fonts (Settings > Theme), served from our own address so nobody
// needs to reach a font site. GET /font/<name>. All are free fonts (SIL OFL).
const NPM = "https://cdn.jsdelivr.net/npm/";
const VAR = NPM + "@fontsource-variable/";

const FONTS = {};
function add(family, version, subsets) {
  for (const s of subsets) {
    FONTS[family + "-" + s] = VAR + family + "@" + version + "/files/" + family + "-" + s + "-wght-normal.woff2";
  }
}
add("nunito", "5.3.1", ["latin", "latin-ext", "cyrillic"]);
add("lora", "5.3.1", ["latin", "latin-ext", "cyrillic"]);
add("estedad", "5.3.1", ["arabic"]);
add("rubik", "5.3.1", ["arabic"]);
add("noto-naskh-arabic", "5.3.1", ["arabic"]);
FONTS["samim"] = NPM + "samim-font@4.0.5/dist/Samim.woff2";
FONTS["samim-bold"] = NPM + "samim-font@4.0.5/dist/Samim-Bold.woff2";
FONTS["sahel"] = NPM + "sahel-font@3.4.0/dist/Sahel-VF.woff2";
FONTS["koodak"] = "https://cdn.jsdelivr.net/gh/harfchin-fonts/koodak@2ffea79559a8b939f53232ca55092e8f28fc236f/fonts/IRKoodak.ttf";

export async function handleFont(url) {
  const name = url.pathname.slice("/font/".length);
  if (!Object.prototype.hasOwnProperty.call(FONTS, name)) return new Response("not found", { status: 404 });
  const source = FONTS[name];
  const res = await fetch(source, { cf: { cacheEverything: true, cacheTtl: 2592000 } });
  if (!res.ok) return new Response("unavailable", { status: 502 });
  return new Response(res.body, {
    headers: {
      "Content-Type": source.endsWith(".ttf") ? "font/ttf" : "font/woff2",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
