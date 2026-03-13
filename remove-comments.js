#!/usr/bin/env node
/**
 * remove_comments.js
 * Removes all comments from JavaScript/TypeScript files.
 * Usage: node remove_comments.js <file_or_directory> [--dry-run]
 *
 * - Handles // single-line comments
 * - Handles /* block comments *\/
 * - Handles <!-- HTML-style comments (JSX)
 * - Preserves strings and regex literals (won't strip URLs like "http://...")
 * - Use --dry-run to preview without modifying files
 */

import fs from "fs";
import path from "path"
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const target = args.find((a) => !a.startsWith("--"));

if (!target) {
  console.error("Usage: node remove_comments.js <file_or_directory> [--dry-run]");
  process.exit(1);
}

function removeComments(code) {
  let result = "";
  let i = 0;

  while (i < code.length) {
    // String: single quote
    if (code[i] === "'" || code[i] === '"' || code[i] === "`") {
      const quote = code[i];
      result += code[i++];
      while (i < code.length) {
        if (code[i] === "\\" && quote !== "`") {
          result += code[i++];
          result += code[i++];
        } else if (code[i] === quote) {
          result += code[i++];
          break;
        } else {
          result += code[i++];
        }
      }
      continue;
    }

    // Regex literal (heuristic: after = ( , [ ! & | ? : return)
    if (
      code[i] === "/" &&
      code[i + 1] !== "/" &&
      code[i + 1] !== "*" &&
      /[=(\[,!&|?:;]/.test(result.trimEnd().slice(-1))
    ) {
      result += code[i++];
      while (i < code.length) {
        if (code[i] === "\\" ) {
          result += code[i++];
          result += code[i++];
        } else if (code[i] === "/") {
          result += code[i++];
          // consume flags
          while (i < code.length && /[gimsuy]/.test(code[i])) {
            result += code[i++];
          }
          break;
        } else {
          result += code[i++];
        }
      }
      continue;
    }

    // Single-line comment //
    if (code[i] === "/" && code[i + 1] === "/") {
      while (i < code.length && code[i] !== "\n") i++;
      continue;
    }

    // Block comment /* ... */
    if (code[i] === "/" && code[i + 1] === "*") {
      i += 2;
      while (i < code.length && !(code[i] === "*" && code[i + 1] === "/")) i++;
      i += 2;
      // Remove trailing space on the same line if comment was inline
      continue;
    }

    // JSX/HTML comment {/* ... */} — already handled above as block comment
    // <!-- ... --> style (rare in JSX but handle it)
    if (code[i] === "<" && code.slice(i, i + 4) === "<!--") {
      i += 4;
      while (i < code.length && code.slice(i, i + 3) !== "-->") i++;
      i += 3;
      continue;
    }

    result += code[i++];
  }

  // Clean up lines that are now blank or only whitespace after comment removal
  return result
    .split("\n")
    .map((line) => (line.trim() === "" ? "" : line.replace(/\s+$/, "")))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n"); // collapse 3+ blank lines to 2
}

const EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"]);

function processFile(filePath) {
  const ext = path.extname(filePath);
  if (!EXTENSIONS.has(ext)) return;

  const original = fs.readFileSync(filePath, "utf8");
  const cleaned = removeComments(original);

  if (original === cleaned) {
    console.log(`  (no change) ${filePath}`);
    return;
  }

  if (dryRun) {
    console.log(`  [dry-run] Would modify: ${filePath}`);
  } else {
    fs.writeFileSync(filePath, cleaned, "utf8");
    console.log(`  ✓ Cleaned: ${filePath}`);
  }
}

function processPath(targetPath) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    processFile(targetPath);
  } else if (stat.isDirectory()) {
    const entries = fs.readdirSync(targetPath);
    for (const entry of entries) {
      if (entry === "node_modules" || entry === ".git") continue;
      processPath(path.join(targetPath, entry));
    }
  }
}

console.log(`\nRemoving comments from: ${target}${dryRun ? " (DRY RUN)" : ""}\n`);
processPath(target);
console.log("\nDone.");