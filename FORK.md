# Gemini XO - Privacy-Enhanced Fork

This is a privacy-enhanced fork of
[Google's Gemini CLI](https://github.com/google-gemini/gemini-cli).

## <img src="icons/shield.png" width="24" height="24"> Privacy Enhancements

This fork adds granular privacy controls for users who want to use OAuth
authentication without enabling Google's remote telemetry and experiment
systems.

### New Privacy Settings

| Setting                                                                               | Default | Purpose                                                               |
| ------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------- |
| <img src="icons/eye.png" width="16" height="16"> `privacy.enableRemoteExperiments`    | `false` | When false, prevents Google from remotely enabling/disabling features |
| <img src="icons/lock.png" width="16" height="16"> `privacy.enableCodeAssistTelemetry` | `false` | When false, disables Clearcut telemetry logging when using OAuth      |

### Privacy by Default

This fork defaults both settings to `false` for maximum privacy. No
configuration needed - privacy is protected out of the box.

### Optional: Enabling Google Features

If you want to enable remote experiments or telemetry:

```json
{
  "privacy": {
    "usageStatisticsEnabled": true,
    "enableRemoteExperiments": true,
    "enableCodeAssistTelemetry": true
  }
}
```

### What This Protects Against (by default)

1. **Remote Experiments** - Google's Code Assist server can remotely
   enable/disable features in the CLI. With `enableRemoteExperiments: false`
   (default), your CLI behavior is fully local.

2. **Clearcut Telemetry** - Even with OAuth, usage data can be sent to
   `play.googleapis.com`. With `enableCodeAssistTelemetry: false` (default),
   this is blocked.

3. **Usage Statistics** - Aggregate usage data collection. Set
   `usageStatisticsEnabled: false` to disable (not default).

## <img src="icons/wrench.png" width="24" height="24"> Build Profiles

This fork includes optimized build profiles:

```bash
# Production build (12MB, minified, no console/debugger)
npm run bundle

# Development build (23MB + sourcemaps)
npm run bundle:dev
```

## <img src="icons/palette.png" width="24" height="24"> Gogh Themes

This fork bundles all **362** [Gogh](https://github.com/Gogh-Co/Gogh) color
schemes. Use `/theme` in Gemini CLI to browse and switch themes.

All Gogh themes are prefixed with `gogh-` (e.g., `gogh-catppuccin-mocha`,
`gogh-dracula`, `gogh-nord`, `gogh-tokyo-night`).

To regenerate themes from source:

```bash
npm run generate:gogh-themes
```

## <img src="icons/gear.png" width="24" height="24"> Patch System

Privacy settings are maintained via an idempotent patch system:

```bash
# Apply patches after upstream merge
npm run patches:apply

# Dry run (preview changes)
npm run patches:apply -- --dry-run
```

Patches in `patches/` directory:

- `privacy-settings.js` - Ensures privacy settings with `false` defaults
- `branding.js` - Ensures `gsharp` and `gemini-sharp` bin aliases

## <img src="icons/settings.png" width="24" height="24"> Installation

```bash
# Clone this fork
git clone https://github.com/johnzfitch/gemini-xo.git
cd gemini-xo

# Install dependencies
npm install

# Build
npm run build
npm run bundle

# Link globally
ln -sf $(pwd)/bundle/gemini.js ~/.local/bin/gemini
```

## Upstream Sync

This fork stays in sync with upstream `google-gemini/gemini-cli` while
maintaining privacy enhancements.

```bash
# Fetch upstream changes
git fetch upstream

# Merge upstream (privacy settings will be preserved)
git merge upstream/main
```

## License

Apache 2.0 - Same as upstream Gemini CLI.
