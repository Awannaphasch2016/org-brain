// CD-058: the sha256 of a calibration item's artifact (evals/grader-calibration
// /manifest.json). Most artifacts are one file: its sha256. A build or a
// screens design is a folder: the sha256 of one line per file, sorted by its
// path inside the folder, "<path> <sha256 of the file>". Used by the
// calibration runner, migration 050's seed (SEED_CALIBRATION_ITEMS) and its
// test, so the three cannot disagree.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

function filesUnder(folder) {
  const found = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) found.push(path);
    }
  };
  walk(folder);
  return found.map((path) => relative(folder, path).split(sep).join("/")).sort();
}

export function isFolderArtifact(path) {
  return statSync(path).isDirectory();
}

// The files of a folder artifact, as { "<path inside>": text }, sorted.
export function folderFiles(folder) {
  return Object.fromEntries(filesUnder(folder).map((inside) => [inside, readFileSync(join(folder, inside), "utf8")]));
}

export function artifactSha256(path) {
  if (!isFolderArtifact(path)) return sha256(readFileSync(path));
  return sha256(filesUnder(path).map((inside) => `${inside} ${sha256(readFileSync(join(path, inside)))}\n`).join(""));
}
