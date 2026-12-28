<p align="center">
  <img src="assets/banner.png" width="100%" alt="" />
</p>

<h1 align="center">Endelito</h1>

<p align="center">
  Play <a href="https://play.endel.io/en">Endel</a> soundscapes from the macOS menu bar.
  <br />
  <a href="https://github.com/altaywtf/endelito/releases/latest"><b>Download for macOS 13 or later</b></a> · <a href="#privacy">Privacy</a>
</p>

## First launch

The download is signed and notarized for Apple silicon. If the release includes `SHA256SUMS`,
download it beside the ZIP and run `shasum -a 256 -c SHA256SUMS` in that directory.

1. Unzip the download and move `Endelito.app` to Applications.
2. Open Endelito and choose **Show Player** from the menu bar to sign in.
3. Choose a soundscape under **Source**.

You stay signed in across restarts.
If playback stops, choose **Show Player** and check for a prompt from Endel.

## Privacy

Before sharing WebKit data or files from `~/Library/Application Support/Endelito/`,
remove cookies, account details and page URLs. Check both `state.json` and `debug.json`.

[Build from source](CONTRIBUTING.md#build) · [MIT](LICENSE)
