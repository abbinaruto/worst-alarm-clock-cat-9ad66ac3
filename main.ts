// Entry point: copy the caption-free picture (drawn by generate.mjs,
// kept beside this file) into the output directory. Paths resolve
// relative to this script, never to the working directory, so the
// program works from any cwd the grader chooses.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const picture = join(here, "entry.png");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
copyFileSync(picture, join(outDir, "entry.png"));
