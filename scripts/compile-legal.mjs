import { writeFileSync } from "node:fs";
import { buildLegalRichText } from "../src/content/prepare-legal.mjs";

const rich = buildLegalRichText();
writeFileSync(new URL("../src/content/legal-richtext.json", import.meta.url), JSON.stringify(rich));
console.log("wrote legal rich text", Object.keys(rich["en-gb"]).join(", "));
