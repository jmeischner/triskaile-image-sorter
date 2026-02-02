import fs from "node:fs/promises";
import path from "node:path";
import { Command } from "commander";
import { scanDeleteDirs, scanImages } from "./scan";
import { dedupeImages } from "./dedupe";
import { readCsv, mergeCsvRows, sortRowsForOutput, writeCsv } from "./csv";
import { copyDeleteFolders, copyOrMove } from "./copy";

type CliOptions = {
  input: string;
  output?: string;
  csv?: string;
  dryRun: boolean;
  mode: "copy" | "move";
};

const ensureDir = async (dir: string) => {
  await fs.mkdir(dir, { recursive: true });
};

const run = async (options: CliOptions) => {
  const inputDir = path.resolve(options.input);
  const defaultBaseDir = path.join(
    path.dirname(inputDir),
    `flattened_${path.basename(inputDir)}`
  );
  const outputDir = path.resolve(options.output ?? path.join(defaultBaseDir, "images"));
  const outputBaseDir = path.dirname(outputDir);
  const csvPath = path.resolve(options.csv ?? path.join(outputBaseDir, "images.csv"));

  const scanned = await scanImages(inputDir);
  const deleteDirs = await scanDeleteDirs(inputDir);
  const deduped = await dedupeImages(scanned);

  const existing = await readCsv(csvPath);
  const merged = mergeCsvRows(existing, deduped.rows);
  const sortedRows = sortRowsForOutput(merged.rows);

  let copiedCount = 0;

  if (!options.dryRun) {
    await ensureDir(outputDir);
    await ensureDir(path.dirname(csvPath));
    await writeCsv(csvPath, sortedRows);
  }

  const deleteCopied = await copyDeleteFolders(deleteDirs, {
    inputDir,
    outputBaseDir,
    dryRun: options.dryRun
  });

  copiedCount = await copyOrMove(deduped.copyCandidates, {
    outputDir,
    inputDir,
    dryRun: options.dryRun,
    mode: options.mode
  });

  const summaryLines = [
    `Files found: ${scanned.length}`,
    `Unique images: ${deduped.uniqueCount}`,
    `Duplicates: ${deduped.duplicateCount}`,
    `Copied: ${copiedCount}`,
    `Skipped (delete): ${deduped.deleteCount}`,
    `Delete folders copied: ${deleteCopied}`,
    `CSV: ${csvPath}`
  ];

  if (options.dryRun) {
    summaryLines.push("Dry-run: no files or CSV written");
  }

  console.log(summaryLines.join("\n"));
};

const program = new Command();

program
  .name("image-sorter")
  .description("Scan, deduplicate, and export images to a flat output")
  .requiredOption("--input <dir>", "input directory")
  .option("--output <dir>", "output directory for flat images")
  .option("--csv <file>", "CSV file path")
  .option("--dry-run", "show actions without writing", false)
  .option("--mode <mode>", "copy or move", "copy");

program.parse(process.argv);

const opts = program.opts<CliOptions>();
if (opts.mode !== "copy" && opts.mode !== "move") {
  console.error("--mode must be copy or move");
  process.exit(1);
}

run({
  input: opts.input,
  output: opts.output,
  csv: opts.csv,
  dryRun: opts.dryRun,
  mode: opts.mode
}).catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
