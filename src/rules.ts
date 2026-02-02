import path from "node:path";
import { RuleResult } from "./types";

const contains = (value: string, needle: string) =>
  value.toLowerCase().includes(needle.toLowerCase());

const startsWith = (value: string, needle: string) =>
  value.toLowerCase().startsWith(needle.toLowerCase());

export const evaluateRules = (relPath: string): RuleResult => {
  const dirName = path.dirname(relPath);
  const parts = dirName === "." ? [] : dirName.split(path.sep);

  const hasDelete = parts.some((part) => contains(part, "delete"));
  if (hasDelete) {
    return {
      dolphin: "",
      isDelete: true,
      originalFolder: parts.join(path.sep),
      priority: 0
    };
  }

  const indFolder = parts.find((part) => startsWith(part, "ind"));
  if (indFolder) {
    return {
      dolphin: "true",
      isDelete: false,
      originalFolder: indFolder,
      priority: 1
    };
  }

  const hasInteret = parts.some((part) => contains(part, "interet"));
  if (hasInteret) {
    return {
      dolphin: "true",
      isDelete: false,
      originalFolder: parts.join(path.sep),
      priority: 2
    };
  }

  const hasAutre = parts.some((part) => contains(part, "autre"));
  if (hasAutre) {
    return {
      dolphin: "false",
      isDelete: false,
      originalFolder: parts.join(path.sep),
      priority: 3
    };
  }

  return {
    dolphin: "",
    isDelete: false,
    originalFolder: parts.join(path.sep),
    priority: 4
  };
};

export const isDeletePath = (relPath: string): boolean => {
  const dirName = path.dirname(relPath);
  const parts = dirName === "." ? [] : dirName.split(path.sep);
  return parts.some((part) => contains(part, "delete"));
};
