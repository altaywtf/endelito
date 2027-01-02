<p align="center">
  <img src="assets/banner.webp" width="100%" alt="" />
</p>

<h1 align="center">Endelito</h1>

<p align="center">
  Play <a href="https://play.endel.io/en">Endel</a> soundscapes from the macOS menu bar.
  <br />
  <a href="https://github.com/altaywtf/endelito/releases/latest"><b>Download for Mac</b></a> · <a href="#install">Homebrew</a> · <a href="#update">Update</a> · <a href="#privacy">Privacy</a>
</p>

## Install

Endelito requires Apple silicon and macOS 13 or later. The app is signed and notarized.

```sh
brew install --cask altaywtf/tap/endelito
```

If you already installed Endelito from a ZIP, quit it and move `Endelito.app`
out of Applications before running the command.

To install manually, [download the latest ZIP](https://github.com/altaywtf/endelito/releases/latest).
If the release includes `SHA256SUMS`, download it beside the ZIP and run
`shasum -a 256 -c SHA256SUMS` in that directory. Unzip the download and move
`Endelito.app` to Applications.

## First launch

1. Open Endelito and choose **Show Player** from the menu bar to sign in.
2. Choose a soundscape under **Source**.

Endelito keeps WebKit data across restarts, but you may need to sign in again.
If playback stops, choose **Show Player** and check for an Endel prompt.

## Update

Quit Endelito before updating. If you installed it with Homebrew, run:

```sh
brew upgrade --cask altaywtf/tap/endelito
```

If you installed it manually, replace `Endelito.app` in Applications with the
copy from the latest ZIP. Reopen Endelito after updating.

## Privacy

Before sharing WebKit data or files from `~/Library/Application Support/Endelito/`,
remove cookies, account details and page URLs. Check both `state.json` and `debug.json`.

[Build from source](CONTRIBUTING.md#build) · [MIT](LICENSE)
