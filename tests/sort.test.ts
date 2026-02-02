import test from "node:test";
import assert from "node:assert/strict";
import { sortRowsForOutput } from "../src/csv";
import { CsvRow } from "../src/types";

const baseRow = (overrides: Partial<CsvRow>): CsvRow => ({
  id: "hash",
  source_filename: "file.jpg",
  original_folder: "",
  dolphin: "",
  datetime_original: "",
  gps_lat: "",
  gps_lon: "",
  duplicate_count: "1",
  duplicate_sources: "file.jpg",
  filename_out: "file.jpg",
  ...overrides
});

test("sortRowsForOutput: delete rows first and sorted", () => {
  const rows = [
    baseRow({ id: "1", source_filename: "z/delete/img2.jpg" }),
    baseRow({ id: "2", source_filename: "a/delete/img1.jpg" }),
    baseRow({ id: "3", source_filename: "normal/img3.jpg" })
  ];

  const sorted = sortRowsForOutput(rows);
  assert.equal(sorted[0].source_filename, "a/delete/img1.jpg");
  assert.equal(sorted[1].source_filename, "z/delete/img2.jpg");
  assert.equal(sorted[2].source_filename, "normal/img3.jpg");
});
