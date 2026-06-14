import { access, readFile } from "node:fs/promises";
import { analyzeTranscript, toActionCsv, toCrmJson, toMarkdownBrief } from "../src/parser.js";

const requiredFiles = [
  "index.html",
  "src/app.js",
  "src/parser.js",
  "src/styles.css",
  "data/sample-transcript.txt",
  "data/sample-transcripts.js",
  "scripts/generate-brief.mjs",
  "scripts/serve.mjs",
  "docs/product-brief.md",
  "README.md"
];

for (const file of requiredFiles) {
  await access(file);
}

const transcript = await readFile("data/sample-transcript.txt", "utf8");
const brief = analyzeTranscript({ transcript });
const markdown = toMarkdownBrief(brief);
const json = toCrmJson(brief);
const csv = toActionCsv(brief);

if (!brief.decisions.length) throw new Error("Expected at least one decision.");
if (!brief.risks.length) throw new Error("Expected at least one risk.");
if (brief.actions.length < 3) throw new Error("Expected at least three actions.");
if (!markdown.includes("Owner / Action Routing")) throw new Error("Markdown brief is missing routing section.");
if (!json.actions.length) throw new Error("CRM JSON missing actions.");
if (!csv.includes('"Account","Task","Owner"')) throw new Error("CSV header missing.");

console.log(`Checked ${requiredFiles.length} files and parsed ${brief.actions.length} routed action(s).`);
