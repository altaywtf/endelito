# Contributing

Requires macOS 13 or later, Xcode command line tools, and Node.js. Mise is
optional.

## Build

```sh
make build     # build/Endelito.app, ad-hoc signed
make package-release  # stage an ad-hoc build in dist/Endelito
make install   # rebuild and copy to /Applications (override APPLICATIONS_DIR)
```

Builds target the minimum macOS version in [Info.plist](app/Info.plist).
Local builds default to `dev`. The [release workflow](.github/workflows/release.yml)
stamps the planned version and signs the staged app on a separate runner.

## Validate

```sh
make verify               # the gate
mise run verify           # the gate, skipped when sources are unchanged
mise run --force verify   # the gate, never skipped
```

For UI changes, open `build/Endelito.app` and check its menu bar item:

1. Choose **Show Player** and sign in if needed.
2. Select a different Source while paused; it should remain paused.
3. Play, then select another source; playback should resume after loading.
4. Pause while a source loads; it should stay paused when loading finishes.
5. Reload, close and reopen the player, then quit from the menu.

Run one copy at a time: builds share the `local.endelito` bundle identifier,
WebKit storage, and diagnostics. Audible playback and website login are only
proven by hand.

## Invariants

- Endelito stays a menu bar WebKit player.
- Accessibility, global input monitoring, screen recording, key logging,
  system-wide event posting, network services, and remote control endpoints
  need an explicit security review and approval.

## Issues and pull requests

Bug reports need macOS and app versions, Mac architecture, install method and
[sanitized](README.md#privacy) `make doctor` output. It checks tools, the local
build, the process and whether `state.json` parses. Also remove your username
from paths and any quoted `state.json` text.

Use Conventional Commits and keep each pull request to one change. Report
vulnerabilities through
[Security](https://github.com/altaywtf/.github/blob/main/SECURITY.md).
