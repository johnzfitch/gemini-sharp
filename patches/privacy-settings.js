/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
/**
 * Privacy Settings Patch
 *
 * Ensures privacy settings exist in settingsSchema.ts with privacy-friendly defaults.
 * - enableRemoteExperiments: default false (prevents remote feature flags)
 * - enableCodeAssistTelemetry: default false (prevents Clearcut logging)
 *
 * This patch handles both:
 * - Adding settings if missing (fresh upstream)
 * - Converting disable* → enable* naming if needed
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SETTINGS_SCHEMA_PATH = resolve(
  __dirname,
  '../packages/cli/src/config/settingsSchema.ts',
);

// Expected privacy settings with privacy-friendly defaults (default: false)
// - enableRemoteExperiments: prevents Google from remotely enabling/disabling features
// - enableCodeAssistTelemetry: prevents Clearcut telemetry logging via OAuth

/**
 * Check if patch is already applied
 */
export function check() {
  const content = readFileSync(SETTINGS_SCHEMA_PATH, 'utf-8');

  // Check for enable* naming (our desired state)
  const hasEnableRemote = content.includes('enableRemoteExperiments');
  const hasEnableTelemetry = content.includes('enableCodeAssistTelemetry');

  // Check for disable* naming (old naming or upstream)
  const hasDisableRemote = content.includes('disableRemoteExperiments');
  const hasDisableTelemetry = content.includes('disableCodeAssistTelemetry');

  if (hasEnableRemote && hasEnableTelemetry) {
    // Check defaults are privacy-friendly (false)
    const remoteMatch = content.match(
      /enableRemoteExperiments[\s\S]*?default:\s*(true|false)/,
    );
    const telemetryMatch = content.match(
      /enableCodeAssistTelemetry[\s\S]*?default:\s*(true|false)/,
    );

    const remoteDefault = remoteMatch?.[1];
    const telemetryDefault = telemetryMatch?.[1];

    if (remoteDefault === 'false' && telemetryDefault === 'false') {
      return { applied: true, message: 'Privacy settings already applied' };
    }
    return {
      applied: false,
      message: `Privacy settings exist but defaults need updating (remote: ${remoteDefault}, telemetry: ${telemetryDefault})`,
    };
  }

  if (hasDisableRemote || hasDisableTelemetry) {
    return {
      applied: false,
      message: 'Found disable* naming, needs conversion to enable*',
    };
  }

  return {
    applied: false,
    message: 'Privacy settings not found, need to add them',
  };
}

/**
 * Apply the patch
 */
export function apply(options = {}) {
  const { dryRun = false, verbose = false } = options;
  let content = readFileSync(SETTINGS_SCHEMA_PATH, 'utf-8');
  let modified = false;
  const changes = [];

  // Convert disableRemoteExperiments → enableRemoteExperiments
  if (content.includes('disableRemoteExperiments')) {
    // Replace the entire setting definition
    content = content.replace(
      /disableRemoteExperiments:\s*\{[\s\S]*?showInDialog:\s*false,?\s*\},?/,
      `enableRemoteExperiments: {
        type: 'boolean',
        label: 'Enable Remote Experiments',
        category: 'Privacy',
        requiresRestart: true,
        default: false,
        description:
          'Enable fetching remote experiment flags from Google. When false, prevents Google from remotely enabling/disabling features.',
        showInDialog: false,
      },`,
    );
    modified = true;
    changes.push(
      'Converted disableRemoteExperiments → enableRemoteExperiments',
    );
  }

  // Convert disableCodeAssistTelemetry → enableCodeAssistTelemetry
  if (content.includes('disableCodeAssistTelemetry')) {
    content = content.replace(
      /disableCodeAssistTelemetry:\s*\{[\s\S]*?showInDialog:\s*false,?\s*\},?/,
      `enableCodeAssistTelemetry: {
        type: 'boolean',
        label: 'Enable Code Assist Telemetry',
        category: 'Privacy',
        requiresRestart: true,
        default: false,
        description:
          'Enable Clearcut telemetry logging when using OAuth authentication. When false, prevents usage data from being sent to play.googleapis.com.',
        showInDialog: false,
      },`,
    );
    modified = true;
    changes.push(
      'Converted disableCodeAssistTelemetry → enableCodeAssistTelemetry',
    );
  }

  // If enable* settings exist but with wrong defaults, fix them
  if (content.includes('enableRemoteExperiments')) {
    const beforeFix = content;
    content = content.replace(
      /(enableRemoteExperiments[\s\S]*?default:\s*)true/,
      '$1false',
    );
    if (content !== beforeFix) {
      modified = true;
      changes.push('Set enableRemoteExperiments default to false');
    }
  }

  if (content.includes('enableCodeAssistTelemetry')) {
    const beforeFix = content;
    content = content.replace(
      /(enableCodeAssistTelemetry[\s\S]*?default:\s*)true/,
      '$1false',
    );
    if (content !== beforeFix) {
      modified = true;
      changes.push('Set enableCodeAssistTelemetry default to false');
    }
  }

  // If neither exist, add them after usageStatisticsEnabled
  if (
    !content.includes('enableRemoteExperiments') &&
    !content.includes('disableRemoteExperiments')
  ) {
    const insertPoint = content.indexOf('usageStatisticsEnabled');
    if (insertPoint !== -1) {
      // Find the end of the usageStatisticsEnabled setting block
      const afterUsage = content.indexOf('},', insertPoint);
      if (afterUsage !== -1) {
        const beforeInsert = content.slice(0, afterUsage + 2);
        const afterInsert = content.slice(afterUsage + 2);

        const newSettings = `
      enableRemoteExperiments: {
        type: 'boolean',
        label: 'Enable Remote Experiments',
        category: 'Privacy',
        requiresRestart: true,
        default: false,
        description:
          'Enable fetching remote experiment flags from Google. When false, prevents Google from remotely enabling/disabling features.',
        showInDialog: false,
      },
      enableCodeAssistTelemetry: {
        type: 'boolean',
        label: 'Enable Code Assist Telemetry',
        category: 'Privacy',
        requiresRestart: true,
        default: false,
        description:
          'Enable Clearcut telemetry logging when using OAuth authentication. When false, prevents usage data from being sent to play.googleapis.com.',
        showInDialog: false,
      },`;

        content = beforeInsert + newSettings + afterInsert;
        modified = true;
        changes.push('Added enableRemoteExperiments setting');
        changes.push('Added enableCodeAssistTelemetry setting');
      }
    }
  }

  if (modified) {
    if (verbose) {
      process.stdout.write('Changes:\n');
      changes.forEach((c) => process.stdout.write(`  - ${c}\n`));
    }

    if (!dryRun) {
      writeFileSync(SETTINGS_SCHEMA_PATH, content);
      return { success: true, changes };
    }
    return { success: true, dryRun: true, changes };
  }

  return { success: true, message: 'No changes needed', changes: [] };
}

export const name = 'privacy-settings';
export const description =
  'Ensures privacy settings exist with privacy-friendly defaults';
