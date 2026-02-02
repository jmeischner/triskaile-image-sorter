import path from "node:path";
import os from "node:os";
import fs from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";
import { dedupeImages } from "../src/dedupe";
import { ScannedFile } from "../src/types";

const makeTempDir = async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "img-sorter-"));
  return dir;
};

test("dedupe: merges by content hash and tracks sources", async () => {
  const dir = await makeTempDir();
  const fileA = path.join(dir, "a.jpg");
  const fileB = path.join(dir, "b.jpg");
  const fileC = path.join(dir, "c.jpg");

  const content = Buffer.from("same-content");
  await fs.writeFile(fileA, content);
  await fs.writeFile(fileB, content);
  await fs.writeFile(fileC, Buffer.from("unique"));

  const files: ScannedFile[] = [
    { absPath: fileA, relPath: "a.jpg", fileName: "a.jpg" },
    { absPath: fileB, relPath: "b.jpg", fileName: "b.jpg" },
    { absPath: fileC, relPath: "c.jpg", fileName: "c.jpg" }
  ];

  const result = await dedupeImages(files);
  assert.equal(result.uniqueCount, 2);
  assert.equal(result.duplicateCount, 1);

  const row = result.rows.find((item) => item.duplicate_count === "2");
  assert.ok(row);
  assert.equal(row?.duplicate_sources, "a.jpg | b.jpg");
});
