#!/usr/bin/env bash
set -euo pipefail

APP="${1:?app path required}"
VERSION="${2:?version required}"
PLIST="$APP/Contents/Info.plist"
RESOURCES="$APP/Contents/Resources"

fail() {
  printf 'smoke: %s\n' "$*" >&2
  exit 1
}

test -x "$APP/Contents/MacOS/Endelito" || fail "missing app executable"
minimum="$(plutil -extract LSMinimumSystemVersion raw -o - "$PLIST")"
targets="$(xcrun vtool -show-build "$APP/Contents/MacOS/Endelito" | awk '$1 == "minos" { print $2 }' | sort -u)"
normalize() {
  sed -E 's/(\.0)+$//' <<< "$1"
}
test -n "$targets" && test "$(normalize "$targets")" = "$(normalize "$minimum")" ||
  fail "executable targets macOS $targets, Info.plist requires $minimum"
test -f "$RESOURCES/EndelitoBridge.js" || fail "missing WebKit bridge script"
test -f "$RESOURCES/sources.json" || fail "missing sources catalog"
test -f "$RESOURCES/AppIcon.icns" || fail "missing app icon"
test -f "$RESOURCES/MenuBarIconTemplate.png" || fail "missing menu bar icon"

for key in CFBundleShortVersionString CFBundleVersion; do
  test "$(plutil -extract "$key" raw -o - "$PLIST")" = "$VERSION" || fail "unexpected $key"
done
grep -Fq "\"endelito/$VERSION\"" "$RESOURCES/EndelitoBridge.js" || fail "unexpected bridge version"

test "$(plutil -extract CFBundleIdentifier raw -o - "$PLIST")" = "local.endelito" || fail "unexpected bundle id"
test "$(plutil -extract CFBundleName raw -o - "$PLIST")" = "Endelito" || fail "unexpected bundle name"
test "$(plutil -extract LSUIElement raw -o - "$PLIST")" = "true" || fail "app is not menu-bar-only"

codesign --verify --deep --strict "$APP"

if [[ "${3:-}" == release ]]; then
  test "$(cat "$(dirname "$APP")/VERSION")" = "$VERSION" || fail "unexpected packaged version"
  test "$(lipo -archs "$APP/Contents/MacOS/Endelito")" = arm64 || fail "unexpected architecture"
  signature="$(codesign -dv --verbose=4 "$APP" 2>&1)"
  grep -q '^Authority=Developer ID Application:' <<< "$signature" || fail "missing Developer ID"
  grep -q '^TeamIdentifier=54QY62678F$' <<< "$signature" || fail "unexpected signing team"
  grep -q 'flags=.*(runtime)' <<< "$signature" || fail "missing hardened runtime"
  xcrun stapler validate "$APP"
  spctl --assess --type execute --verbose=4 "$APP"
fi

printf 'smoke: ok\n'
