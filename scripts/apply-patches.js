#!/usr/bin/env node
/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PATCHES_DIR = resolve(__dirname, '../patches');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const verbose = args.includes('--verbose');

async function main() {
  console.log('Gemini Sharp Patch Applicator');
  console.log('─'.repeat(40));

  if (dryRun) {
    console.log('DRY RUN - no changes will be made\n');
  }

  // Find all patch files
  const patchFiles = readdirSync(PATCHES_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();

  if (patchFiles.length === 0) {
    console.log('No patches found.');
    return;
  }

  console.log(`Found ${patchFiles.length} patch(es)\n`);

  let applied = 0;
  let skipped = 0;
  let failed = 0;

  for (const file of patchFiles) {
    const patchPath = resolve(PATCHES_DIR, file);

    try {
      const patch = await import(patchPath);
      const name = patch.name || file.replace('.js', '');

      process.stdout.write(`[${name}] `);

      // Check if already applied
      const checkResult = patch.check();

      if (checkResult.applied) {
        console.log(`✓ Already applied`);
        if (verbose) {
          console.log(`  ${checkResult.message}`);
        }
        skipped++;
        continue;
      }

      if (verbose) {
        console.log(`  Status: ${checkResult.message}`);
      }

      // Apply the patch
      const result = patch.apply({ dryRun, verbose });

      if (result.success) {
        if (result.dryRun) {
          console.log(`○ Would apply (${result.changes?.length || 0} changes)`);
        } else if (result.changes?.length > 0) {
          console.log(`✓ Applied (${result.changes.length} changes)`);
          if (verbose) {
            result.changes.forEach((c) => console.log(`    - ${c}`));
          }
        } else {
          console.log(`- No changes needed`);
        }
        applied++;
      } else {
        console.log(`✗ Failed: ${result.message || 'Unknown error'}`);
        failed++;
      }
    } catch (error) {
      console.log(`✗ Error: ${error.message}`);
      if (verbose) {
        console.error(error.stack);
      }
      failed++;
    }
  }

  console.log('\n' + '─'.repeat(40));
  console.log(
    `Summary: ${applied} applied, ${skipped} already applied, ${failed} failed`,
  );

  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
