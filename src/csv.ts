import fs from "node:fs/promises";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import { CsvRow } from "./types";
import { isDeletePath } from "./rules";

type CsvState = {
  rows: CsvRow[];
  order: string[];
  map: Map<string, CsvRow>;
};

const emptyCsvState = (): CsvState => ({ rows: [], order: [], map: new Map() });

export const readCsv = async (csvPath: string): Promise<CsvState> => {
  try {
    const content = await fs.readFile(csvPath, "utf8");
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true
    }) as CsvRow[];

    const map = new Map<string, CsvRow>();
    const order: string[] = [];
    for (const record of records) {
      map.set(record.id, record);
      order.push(record.id);
    }

    return { rows: records, order, map };
  } catch {
    return emptyCsvState();
  }
};

const mergeRow = (existing: CsvRow, incoming: CsvRow): CsvRow => {
  const merged: CsvRow = {
    ...existing,
    source_filename: incoming.source_filename,
    original_folder: incoming.original_folder,
    filename_out: incoming.filename_out,
    duplicate_count: incoming.duplicate_count,
    duplicate_sources: incoming.duplicate_sources
  };

  if (!existing.dolphin) {
    merged.dolphin = incoming.dolphin;
  }

  if (!existing.datetime_original) {
    merged.datetime_original = incoming.datetime_original;
  }

  if (!existing.gps_lat) {
    merged.gps_lat = incoming.gps_lat;
  }

  if (!existing.gps_lon) {
    merged.gps_lon = incoming.gps_lon;
  }

  return merged;
};

export const mergeCsvRows = (
  existingState: CsvState,
  incomingRows: CsvRow[]
): CsvState => {
  const { map, order } = existingState;
  const mergedMap = new Map(map);
  const mergedOrder = [...order];

  for (const incoming of incomingRows) {
    const existing = mergedMap.get(incoming.id);
    if (existing) {
      mergedMap.set(incoming.id, mergeRow(existing, incoming));
    } else {
      mergedMap.set(incoming.id, incoming);
      mergedOrder.push(incoming.id);
    }
  }

  const mergedRows = mergedOrder
    .map((id) => mergedMap.get(id))
    .filter((row): row is CsvRow => Boolean(row));

  return { rows: mergedRows, order: mergedOrder, map: mergedMap };
};

export const sortRowsForOutput = (rows: CsvRow[]): CsvRow[] => {
  const deleteRows = rows
    .filter((row) => isDeletePath(row.source_filename))
    .sort((a, b) => a.source_filename.localeCompare(b.source_filename));
  const otherRows = rows.filter((row) => !isDeletePath(row.source_filename));
  return [...deleteRows, ...otherRows];
};

export const writeCsv = async (csvPath: string, rows: CsvRow[]): Promise<void> => {
  const output = stringify(rows, {
    header: true,
    columns: [
      "id",
      "source_filename",
      "original_folder",
      "dolphin",
      "datetime_original",
      "gps_lat",
      "gps_lon",
      "duplicate_count",
      "duplicate_sources",
      "filename_out"
    ]
  });

  await fs.writeFile(csvPath, output, "utf8");
};
