export type DolphinValue = "true" | "false" | "";

export type RuleResult = {
  dolphin: DolphinValue;
  isDelete: boolean;
  originalFolder: string;
  priority: number;
};

export type ScannedFile = {
  absPath: string;
  relPath: string;
  fileName: string;
};

export type ImageEntry = {
  absPath: string;
  relPath: string;
  fileName: string;
  contentHash: string;
  dolphin: DolphinValue;
  isDelete: boolean;
  originalFolder: string;
  priority: number;
  datetimeOriginal: string;
  gpsLat: string;
  gpsLon: string;
};

export type CsvRow = {
  id: string;
  source_filename: string;
  original_folder: string;
  dolphin: DolphinValue;
  datetime_original: string;
  gps_lat: string;
  gps_lon: string;
  duplicate_count: string;
  duplicate_sources: string;
  filename_out: string;
};

export type DedupeResult = {
  rows: CsvRow[];
  uniqueCount: number;
  duplicateCount: number;
  deleteCount: number;
  copyCandidates: CsvRow[];
};
