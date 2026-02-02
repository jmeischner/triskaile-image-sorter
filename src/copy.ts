import fs from "node:fs/promises";
import path from "node:path";
import { CsvRow } from "./types";

type CopyOptions = {
  outputDir: string;
  inputDir: string;
  dryRun: boolean;
  mode: "copy" | "move";
};

type DeleteCopyOptions = {
  inputDir: string;
  outputBaseDir: string;
  dryRun: boolean;
};

const moveFile = async (src: string, dest: string) => {
  try {
    await fs.rename(src, dest);
  } catch {
    await fs.copyFile(src, dest);
    await fs.unlink(src);
  }
};

export const copyOrMove = async (
  rows: CsvRow[],
  options: CopyOptions
): Promise<number> => {
  const { outputDir, inputDir, dryRun, mode } = options;
  let copied = 0;

  for (const row of rows) {
    const source = path.join(inputDir, row.source_filename);
    const dest = path.join(outputDir, row.filename_out);
    if (dryRun) {
      copied += 1;
      continue;
    }

    if (mode === "move") {
      await moveFile(source, dest);
    } else {
      await fs.copyFile(source, dest);
    }
    copied += 1;
  }

  return copied;
};

export const copyDeleteFolders = async (
  deleteDirs: string[],
  options: DeleteCopyOptions
): Promise<number> => {
  const { inputDir, outputBaseDir, dryRun } = options;
  let copied = 0;

  for (const relDir of deleteDirs) {
    const source = path.join(inputDir, relDir);
    const dest = path.join(outputBaseDir, relDir);
    if (dryRun) {
      copied += 1;
      continue;
    }

    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.cp(source, dest, { recursive: true });
    copied += 1;
  }

  return copied;
};
