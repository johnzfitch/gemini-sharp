# Gemini Sharp

Privacy-focused fork of the Google Gemini CLI with a `gsharp` alias, local-first
defaults, and extension-friendly workflows.

- Docs: https://geminicli.com/docs/
- Upstream: https://github.com/google-gemini/gemini-cli
- Fork notes: ./FORK.md
- Security policy: ./SECURITY.md

> [!NOTE] This repository tracks upstream changes and applies a small,
> idempotent patch set. See ./FORK.md for details.

## Overview ![info-24x24](icons/info-24x24.png)

Gemini Sharp keeps the upstream CLI behavior while tightening privacy defaults
and smoothing extension workflows. The fork ships a `gsharp` binary alias,
preserves upstream compatibility, and documents the deltas clearly.

## Quickstart ![play-24x24](icons/play-24x24.png)

Prerequisites: Node.js 20+ and npm.

```bash
# Install dependencies
npm install

# Build the bundle
npm run bundle

# Expose the CLI as gsharp
ln -sf $(pwd)/bundle/gemini.js ~/.local/bin/gsharp

# Start the CLI
./bundle/gemini.js
```

To keep the upstream `gemini` name, link that binary instead of `gsharp`.

## Highlights ![star-24x24](icons/star-24x24.png)

- Privacy-first defaults for OAuth flows.
- `gsharp` and `gemini-sharp` bin aliases for clarity when testing the fork.
- Extension and MCP command output routed to real stdout/stderr for scripting.
- Built-in patch system to keep fork changes minimal and reproducible.
- Bundled Gogh themes for fast theme switching.

## Privacy Defaults ![shield-security-protection-24x24](icons/shield-security-protection-24x24.png)

This fork sets the following to `false` by default:

- `privacy.enableRemoteExperiments`
- `privacy.enableCodeAssistTelemetry`

If you want to enable those features explicitly:

```json
{
  "privacy": {
    "usageStatisticsEnabled": true,
    "enableRemoteExperiments": true,
    "enableCodeAssistTelemetry": true
  }
}
```

## Extensions and MCP ![connect-24x24](icons/connect-24x24.png)

Install and manage extensions:

```bash
gsharp extensions install https://github.com/gemini-cli-extensions/nanobanana
gsharp extensions list --output-format json
```

List MCP servers and confirm connectivity:

```bash
gsharp mcp list
```

If an extension needs an API key, add it to your environment or to the MCP
server config in `~/.gemini/settings.json`.

## Development ![wrench-24x24](icons/wrench-24x24.png)

Common commands:

```bash
# Build all packages
npm run build

# Build production bundle
npm run bundle

# Development bundle with sourcemaps
npm run bundle:dev

# Apply fork patches
npm run patches:apply

# Run unit tests
npm test
```

<details>
<summary>Advanced build profiles</summary>

```bash
# Production build (minified)
npm run bundle

# Development build (sourcemaps)
npm run bundle:dev

# Regenerate Gogh themes
npm run generate:gogh-themes
```

</details>

## Troubleshooting ![warning-24x24](icons/warning-24x24.png)

- If MCP servers do not show up, run `gsharp mcp list` and confirm the server is
  connected.
- If OAuth fails, re-run the CLI and complete the browser login flow, then
  retry.
- If the CLI is not found, verify the symlink in `~/.local/bin` points to
  `./bundle/gemini.js`.

## License ![document-24x24](icons/document-24x24.png)

Apache 2.0. See ./LICENSE. This fork remains compatible with upstream Gemini CLI
licensing.
