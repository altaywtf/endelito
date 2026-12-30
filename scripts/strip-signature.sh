#!/bin/bash
set -euo pipefail

app=$1
codesign --verify --deep --strict "$app"
codesign --remove-signature "$app"
# Some versions of codesign leave the empty directory behind.
if [[ -d "$app/Contents/_CodeSignature" ]]; then
  rmdir "$app/Contents/_CodeSignature"
fi
