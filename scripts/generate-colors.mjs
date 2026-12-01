import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createColorDataset } from "./color-data.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const csvPath = path.resolve(__dirname, "..", "colorsheet.csv");
const outPath = path.resolve(__dirname, "..", "public", "colors.json");

const dataset = createColorDataset(fs.readFileSync(csvPath, "utf-8"));
fs.writeFileSync(outPath, JSON.stringify(dataset));

console.log(`Generated ${dataset.colors.length} colors -> public/colors.json`);
