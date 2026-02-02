import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { evaluateRules } from "../src/rules";

test("rules: delete has highest priority", () => {
  const relPath = path.join("foo", "delete_me", "image.jpg");
  const result = evaluateRules(relPath);
  assert.equal(result.isDelete, true);
  assert.equal(result.dolphin, "");
  assert.equal(result.priority, 0);
});

test("rules: IND sets original_folder to IND folder", () => {
  const relPath = path.join("root", "IND2024", "sub", "image.jpg");
  const result = evaluateRules(relPath);
  assert.equal(result.isDelete, false);
  assert.equal(result.dolphin, "true");
  assert.equal(result.originalFolder, "IND2024");
  assert.equal(result.priority, 1);
});

test("rules: interet beats autre", () => {
  const relPath = path.join("autre", "interet", "image.jpg");
  const result = evaluateRules(relPath);
  assert.equal(result.dolphin, "true");
  assert.equal(result.priority, 2);
});

test("rules: autre sets dolphin false", () => {
  const relPath = path.join("foo", "autre", "image.jpg");
  const result = evaluateRules(relPath);
  assert.equal(result.dolphin, "false");
  assert.equal(result.priority, 3);
});
