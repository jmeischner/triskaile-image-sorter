import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { readExif } from "./exif";
import { evaluateRules } from "./rules";
import { CsvRow, DedupeResult, ImageEntry, ScannedFile } from "./types";

const sha1File = async (filePath: string): Promise<string> => {
  const buffer = await fs.readFile(filePath);
  return crypto.createHash("sha1").update(buffer).digest("hex");
};

const buildEntry = async (file: ScannedFile): Promise<ImageEntry> => {
  const rule = evaluateRules(file.relPath);
  const contentHash = await sha1File(file.absPath);
  const exif = await readExif(file.absPath);

  return {
    absPath: file.absPath,
    relPath: file.relPath,
    fileName: file.fileName,
    contentHash,
    dolphin: rule.dolphin,
    isDelete: rule.isDelete,
    originalFolder: rule.originalFolder,
    priority: rule.priority,
    datetimeOriginal: exif.datetimeOriginal,
    gpsLat: exif.gpsLat,
    gpsLon: exif.gpsLon
  };
};

const selectCanonical = (entries: ImageEntry[]): ImageEntry => {
  return entries.reduce((best, current) => {
    if (!best) return current;
    if (current.priority < best.priority) return current;
    return best;
  }, entries[0]);
};

export const dedupeImages = async (
  files: ScannedFile[]
): Promise<DedupeResult> => {
  const entries: ImageEntry[] = [];
  for (const file of files) {
    entries.push(await buildEntry(file));
  }

  const grouped = new Map<string, ImageEntry[]>();
  for (const entry of entries) {
    const list = grouped.get(entry.contentHash) ?? [];
    list.push(entry);
    grouped.set(entry.contentHash, list);
  }

  const rows: CsvRow[] = [];
  let duplicateCount = 0;
  let deleteCount = 0;
  const copyCandidates: CsvRow[] = [];

  for (const [hash, group] of grouped.entries()) {
    const canonical = selectCanonical(group);
    const duplicateSources = group
      .map((entry) => entry.relPath)
      .sort((a, b) => a.localeCompare(b));

    const row: CsvRow = {
      id: hash,
      source_filename: canonical.relPath,
      original_folder: canonical.originalFolder,
      dolphin: canonical.dolphin,
      datetime_original: canonical.datetimeOriginal,
      gps_lat: canonical.gpsLat,
      gps_lon: canonical.gpsLon,
      duplicate_count: String(group.length),
      duplicate_sources: duplicateSources.join(" | "),
      filename_out: path.basename(canonical.relPath)
    };

    rows.push(row);

    if (group.length > 1) {
      duplicateCount += group.length - 1;
    }

    if (canonical.isDelete) {
      deleteCount += 1;
    } else {
      copyCandidates.push(row);
    }
  }

  return {
    rows,
    uniqueCount: grouped.size,
    duplicateCount,
    deleteCount,
    copyCandidates
  };
};
