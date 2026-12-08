import { writeFileSync } from "node:fs";
import { generateSitemaps } from "../lib/sitemaps";

for (const [name, xml] of Object.entries(generateSitemaps())) {
  writeFileSync(new URL(`../public/${name}`, import.meta.url), xml);
  console.log(`Generated ${name}`);
}
