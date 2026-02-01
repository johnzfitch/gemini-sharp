/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ConfigParameters } from '../config/config.js';
import { Config } from '../config/config.js';

/**
 * Default parameters used for {@link FAKE_CONFIG}
 *
 * Note: enableCodeAssistTelemetry is set to true for tests to work properly.
 * In production, it defaults to false for privacy-first behavior.
 */
export const DEFAULT_CONFIG_PARAMETERS: ConfigParameters = {
  usageStatisticsEnabled: true,
  enableCodeAssistTelemetry: true, // Enable for tests; production defaults to false
  enableRemoteExperiments: true, // Enable for tests; production defaults to false
  debugMode: false,
  sessionId: 'test-session-id',
  proxy: undefined,
  model: 'gemini-9001-super-duper',
  targetDir: '/',
  cwd: '/',
};

/**
 * Produces a config.  Default parameters are set to
 * {@link DEFAULT_CONFIG_PARAMETERS}, optionally, fields can be specified to
 * override those defaults.
 */
export function makeFakeConfig(
  config: Partial<ConfigParameters> = {
    ...DEFAULT_CONFIG_PARAMETERS,
  },
): Config {
  return new Config({
    ...DEFAULT_CONFIG_PARAMETERS,
    ...config,
  });
}
