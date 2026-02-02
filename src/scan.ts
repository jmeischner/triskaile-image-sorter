import fs from "node:fs/promises";
import path from "node:path";
import { ScannedFile } from "./types";

const isJpeg = (fileName: string): boolean => {
  const ext = path.extname(fileName).toLowerCase();
  return ext === ".jpg" || ext === ".jpeg";
};

const isDeleteFolder = (folderName: string): boolean =>
  folderName.toLowerCase().includes("delete");

export const scanImages = async (inputDir: string): Promise<ScannedFile[]> => {
  const results: ScannedFile[] = [];

  const walk = async (currentDir: string) => {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      const absPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        await walk(absPath);
      } else if (entry.isFile() && isJpeg(entry.name)) {
        const relPath = path.relative(inputDir, absPath);
        results.push({
          absPath,
          relPath,
          fileName: entry.name
        });
      }
    }
  };

  await walk(inputDir);
  return results;
};

export const scanDeleteDirs = async (inputDir: string): Promise<string[]> => {
  const results: string[] = [];

  const walk = async (currentDir: string) => {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;

      const absPath = path.join(currentDir, entry.name);
      if (isDeleteFolder(entry.name)) {
        const relPath = path.relative(inputDir, absPath);
        results.push(relPath);
        continue;
      }

      await walk(absPath);
    }
  };

  await walk(inputDir);
  return results;
};
