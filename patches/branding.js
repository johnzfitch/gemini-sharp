/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
/**
 * Branding Patch
 *
 * Ensures gsharp and gemini-sharp bin aliases exist in package.json.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PACKAGE_JSON_PATH = resolve(__dirname, '../package.json');

const REQUIRED_ALIASES = {
  'gemini-sharp': 'bundle/gemini.js',
  gsharp: 'bundle/gemini.js',
};

/**
 * Check if patch is already applied
 */
export function check() {
  const content = readFileSync(PACKAGE_JSON_PATH, 'utf-8');
  const pkg = JSON.parse(content);

  const bin = pkg.bin || {};
  const missingAliases = [];

  for (const [alias, target] of Object.entries(REQUIRED_ALIASES)) {
    if (bin[alias] !== target) {
      missingAliases.push(alias);
    }
  }

  if (missingAliases.length === 0) {
    return { applied: true, message: 'All bin aliases present' };
  }

  return {
    applied: false,
    message: `Missing aliases: ${missingAliases.join(', ')}`,
  };
}

/**
 * Apply the patch
 */
export function apply(options = {}) {
  const { dryRun = false, verbose = false } = options;

  const content = readFileSync(PACKAGE_JSON_PATH, 'utf-8');
  const pkg = JSON.parse(content);
  const changes = [];

  if (!pkg.bin) {
    pkg.bin = {};
  }

  for (const [alias, target] of Object.entries(REQUIRED_ALIASES)) {
    if (pkg.bin[alias] !== target) {
      pkg.bin[alias] = target;
      changes.push(`Added bin alias: ${alias} → ${target}`);
    }
  }

  if (changes.length > 0) {
    if (verbose) {
      process.stdout.write('Changes:\n');
      changes.forEach((c) => process.stdout.write(`  - ${c}\n`));
    }

    if (!dryRun) {
      writeFileSync(PACKAGE_JSON_PATH, JSON.stringify(pkg, null, 2) + '\n');
      return { success: true, changes };
    }
    return { success: true, dryRun: true, changes };
  }

  return { success: true, message: 'No changes needed', changes: [] };
}

export const name = 'branding';
export const description = 'Ensures gsharp and gemini-sharp bin aliases exist';
