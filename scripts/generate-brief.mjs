import { readFile } from "node:fs/promises";
import { analyzeTranscript, toActionCsv, toCrmJson, toMarkdownBrief } from "../src/parser.js";

const args = process.argv.slice(2);
const file = args.find((arg) => !arg.startsWith("--")) || "data/sample-transcript.txt";
const formatArg = args.find((arg) => arg.startsWith("--format="));
const format = formatArg ? formatArg.split("=")[1] : "markdown";

const transcript = await readFile(file, "utf8");
const brief = analyzeTranscript({ transcript });

if (format === "json") {
  console.log(JSON.stringify(toCrmJson(brief), null, 2));
} else if (format === "csv") {
  console.log(toActionCsv(brief));
} else {
  console.log(toMarkdownBrief(brief));
}
