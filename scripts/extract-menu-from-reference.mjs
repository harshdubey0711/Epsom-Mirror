import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const REFERENCE_URL = "https://approval-epsom.vercel.app/";

async function main() {
  const res = await fetch(REFERENCE_URL);
  const html = await res.text();
  const marker = "var M=";
  const start = html.indexOf(marker);
  if (start < 0) throw new Error("Could not find var M= in reference HTML");

  let depth = 0;
  let i = start + marker.length;
  if (html[i] !== "[") throw new Error("Expected array after var M=");
  for (; i < html.length; i++) {
    const ch = html[i];
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) {
        i++;
        break;
      }
    }
  }
  const arrayLiteral = html.slice(start + marker.length, i);
  // eslint-disable-next-line no-eval
  const M = eval(arrayLiteral);

  const outPath = join(dirname(fileURLToPath(import.meta.url)), "..", "content", "menu.raw.json");
  writeFileSync(outPath, JSON.stringify(M, null, 2), "utf8");
  console.log(`Wrote ${outPath} (${M.length} categories)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});