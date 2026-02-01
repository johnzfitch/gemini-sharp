/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { writeToStderr, writeToStdout } from '@google/gemini-cli-core';
import { runExitCleanup } from '../utils/cleanup.js';

function ensureTrailingNewline(message: string): string {
  return message.endsWith('\n') ? message : `${message}\n`;
}

export function writeCliOutput(message: string): void {
  writeToStdout(ensureTrailingNewline(message));
}

export function writeCliWarning(message: string): void {
  writeToStderr(ensureTrailingNewline(message));
}

export function writeCliError(message: string): void {
  writeToStderr(ensureTrailingNewline(message));
}

export async function exitCli(exitCode = 0) {
  await runExitCleanup();
  process.exit(exitCode);
}
