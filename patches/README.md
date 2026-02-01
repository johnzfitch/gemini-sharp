# Gemini Sharp Patches

This directory contains idempotent patches that customize the upstream
gemini-cli for Gemini Sharp.

## Usage

```bash
# Apply all patches
npm run patches:apply

# Dry run (show what would change)
npm run patches:apply -- --dry-run

# Verbose output
npm run patches:apply -- --verbose
```

## Patches

### privacy-settings.js

Ensures privacy settings exist with privacy-friendly defaults:

- `enableRemoteExperiments: false` - Prevents Google from remotely
  enabling/disabling features
- `enableCodeAssistTelemetry: false` - Disables Clearcut telemetry when using
  OAuth

### branding.js

Ensures Gemini Sharp bin aliases exist:

- `gsharp` → `bundle/gemini.js`
- `gemini-sharp` → `bundle/gemini.js`

## Writing Patches

Each patch module must export:

```javascript
export const name = 'patch-name';
export const description = 'What this patch does';

export function check() {
  // Return { applied: boolean, message: string }
}

export function apply(options = {}) {
  // options: { dryRun: boolean, verbose: boolean }
  // Return { success: boolean, changes: string[], dryRun?: boolean }
}
```

Patches should be idempotent - safe to run multiple times.
