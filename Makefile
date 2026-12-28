APP_NAME := Endelito
EXECUTABLE := Endelito
BUILD_DIR := build
APP_DIR := $(BUILD_DIR)/$(APP_NAME).app
CONTENTS_DIR := $(APP_DIR)/Contents
MACOS_DIR := $(CONTENTS_DIR)/MacOS
RESOURCES_DIR := $(CONTENTS_DIR)/Resources
DIST_DIR := dist
PACKAGE_DIR := $(DIST_DIR)/$(APP_NAME)
RELEASE_VERSION ?= dev
MIN_MACOS := $(shell plutil -extract LSMinimumSystemVersion raw -o - app/Info.plist)
APPLICATIONS_DIR ?= /Applications
SOURCES_JSON := app/Resources/sources.json

.PHONY: build build-app package-release check-js test-bridge test-playback doctor run install uninstall smoke verify clean clean-app

build: build-app

build-app:
	mkdir -p "$(MACOS_DIR)" "$(RESOURCES_DIR)"
	cp app/Info.plist "$(CONTENTS_DIR)/Info.plist"
	plutil -replace CFBundleShortVersionString -string "$(RELEASE_VERSION)" "$(CONTENTS_DIR)/Info.plist"
	plutil -replace CFBundleVersion -string "$(RELEASE_VERSION)" "$(CONTENTS_DIR)/Info.plist"
	sed 's/__ENDELITO_VERSION__/$(RELEASE_VERSION)/g' app/Resources/EndelitoBridge.js > "$(RESOURCES_DIR)/EndelitoBridge.js"
	cp "$(SOURCES_JSON)" "$(RESOURCES_DIR)/sources.json"
	swift tools/GenerateAssets.swift "$(RESOURCES_DIR)"
	iconutil -c icns "$(RESOURCES_DIR)/AppIcon.iconset" -o "$(RESOURCES_DIR)/AppIcon.icns"
	xcrun swiftc -target "$$(uname -m)-apple-macosx$(MIN_MACOS)" -Osize -framework AppKit -framework WebKit -o "$(MACOS_DIR)/$(EXECUTABLE)" app/Sources/Endelito/*.swift
	codesign --force --sign - "$(APP_DIR)"
	du -sh "$(APP_DIR)"

package-release: smoke
	rm -rf "$(DIST_DIR)"
	mkdir -p "$(PACKAGE_DIR)"
	cp -R "$(APP_DIR)" "$(PACKAGE_DIR)/"
	printf '%s\n' "$(RELEASE_VERSION)" > "$(PACKAGE_DIR)/VERSION"
	cp README.md LICENSE "$(PACKAGE_DIR)/"

check-js:
	node --check app/Resources/EndelitoBridge.js

test-bridge:
	node scripts/test-bridge.mjs

test-playback:
	node scripts/test-playback.mjs

doctor:
	scripts/doctor.sh

run: build
	open "$(APP_DIR)"

install: build
	ditto --rsrc --extattr "$(APP_DIR)" "$(APPLICATIONS_DIR)/$(APP_NAME).app"
	@printf 'install: %s\n' "$(APPLICATIONS_DIR)/$(APP_NAME).app"
	@printf 'install: open the app once from Applications if Launch Services has not registered it yet\n'

uninstall:
	rm -rf "$(APPLICATIONS_DIR)/$(APP_NAME).app"
	@printf 'uninstall: removed %s\n' "$(APPLICATIONS_DIR)/$(APP_NAME).app"

smoke: build
	scripts/smoke.sh "$(APP_DIR)" "$(RELEASE_VERSION)"

verify:
	$(MAKE) check-js
	for script in scripts/test-*.mjs; do node "$$script" || exit 1; done
	$(MAKE) smoke

clean: clean-app
	rm -rf "$(DIST_DIR)"

clean-app:
	rm -rf "$(APP_DIR)"
