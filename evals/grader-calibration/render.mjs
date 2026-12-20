// Renders the sections of a screens design (lib/uiux-step.mjs) to PNG
// screenshots, one per section at its data-width, with a local headless
// Chrome or Chromium: what the figma-design-grader screenshots in
// production, for a calibration run that has no tools (run.mjs --render).
//
// Each section is rendered alone: its document's <style> and the section,
// in a window as wide as its data-width. Nothing is fetched: the documents
// load no file, and Chrome runs with its network features off.
//
//   node evals/grader-calibration/render.mjs <design folder> <out folder>
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const CANDIDATES = ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];

export function findBrowser(env = process.env) {
  const listed = env.CALIBRATION_CHROME ? [env.CALIBRATION_CHROME] : [];
  return [...listed, ...CANDIDATES].find((path) => existsSync(path)) ?? null;
}

// The height each frame is screenshot at: a phone's or a laptop's, or more
// when the section asks for it (data-height).
const HEIGHT = { 390: 1200, 1280: 1000, 1440: 1400 };

function sectionsOf(html) {
  const style = /<style>([\s\S]*?)<\/style>/i.exec(html)?.[1] ?? "";
  const sections = [];
  const open = /<section\b[^>]*>/gi;
  let match;
  while ((match = open.exec(html))) {
    // Sections are not nested (the screens rules), so the next </section> closes this one.
    const end = html.indexOf("</section>", match.index);
    if (end < 0) break;
    const tag = match[0];
    const label = /aria-label="([^"]*)"/.exec(tag)?.[1] ?? `section ${sections.length + 1}`;
    const width = Number(/data-width="(\d+)"/.exec(tag)?.[1] ?? 1280);
    sections.push({ label, width, html: html.slice(match.index, end + "</section>".length) });
    open.lastIndex = end;
  }
  return { style, sections };
}

const slug = (text) => text.toLowerCase().replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

// Renders every section of every document in designDir; returns
// [{ document, label, width, png }] in document order.
export function renderDesign(designDir, outDir, { browser = findBrowser() } = {}) {
  if (!browser) throw new Error("no Chrome or Chromium found (set CALIBRATION_CHROME): the figma-design-grader's items need rendered screens");
  mkdirSync(outDir, { recursive: true });
  const profile = mkdtempSync(join(tmpdir(), "calibration-chrome-"));
  const shots = [];
  try {
    const documents = readdirSync(designDir).filter((name) => name.endsWith(".html")).sort((a, b) => (a === "screens.html" ? -1 : b === "screens.html" ? 1 : a === "journeys.html" ? 1 : b === "journeys.html" ? -1 : a.localeCompare(b)));
    for (const name of documents) {
      const { style, sections } = sectionsOf(readFileSync(join(designDir, name), "utf8"));
      sections.forEach((section, index) => {
        const page = join(outDir, `${slug(name)}-${String(index + 1).padStart(2, "0")}.html`);
        const png = page.replace(/\.html$/, ".png");
        writeFileSync(page, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${section.label}</title><style>${style}\nhtml,body{margin:0!important;padding:0!important;background:#e2e5eb!important;display:block!important}</style></head><body>${section.html}</body></html>`);
        execFileSync(browser, ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--disable-background-networking", "--disable-component-update", "--disable-sync", `--user-data-dir=${profile}`, `--window-size=${section.width},${HEIGHT[section.width] ?? 1200}`, `--screenshot=${png}`, pathToFileURL(page).href], { stdio: "ignore", timeout: 60_000 });
        rmSync(page);
        shots.push({ document: `design/${name}`, label: section.label, width: section.width, png });
      });
    }
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
  return shots;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [designDir, outDir] = process.argv.slice(2);
  if (!designDir || !outDir) throw new Error("usage: node evals/grader-calibration/render.mjs <design folder> <out folder>");
  for (const shot of renderDesign(resolve(designDir), resolve(outDir))) console.log(`${shot.document} ${shot.width} ${shot.label} -> ${shot.png}`);
}
