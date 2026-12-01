# Snapchat Desktop for Mac

![Snapchat-Desktop-Mac](docs/banner.png)

An unofficial Mac desktop wrapper for [Snapchat for Web](https://web.snapchat.com/). It gives the web app its own window, menu, and an easy way to retry when the connection fails. It is not affiliated with or endorsed by Snap Inc.

> **Status:** This repository previously had no application entry point. The wrapper has been rebuilt, but sign-in, calls, and macOS installation still need testing on a Mac with access to Snapchat for Web. Snapchat controls the web app and may change or restrict access at any time.

## Install

When a tested build is published, download it from the [Releases page](https://github.com/Alivavi0054/Snapchat-Desktop-Mac/releases). Choose **arm64** for Apple Silicon or **x64** for Intel Macs, unzip it, and move Snapchat Desktop to Applications. There is no verified release available yet.

Builds produced by the instructions below are unsigned and not notarized. macOS Gatekeeper may block them; distributing a trusted app requires Apple Developer signing and notarization.

## Use

Open the app and sign in to Snapchat for Web. Use the **Navigation** menu to go home, reload, or move back and forward. External web links open in your default browser. If the page cannot load, check your connection and select **Try again**.

Camera, microphone, and notification access are limited to Snapchat domains and depend on Snapchat's web support and macOS privacy settings. The app stores your web session locally in Electron's normal user-data directory; account authentication and content are handled by Snapchat, not by this project.

## Develop

Requirements: macOS, Node.js 22.12 or newer, npm, and an internet connection.

```sh
npm ci
npm start
npm test
```

The app loads Snapchat over the network, so offline startup displays the retry screen. There is no bundled Snapchat service.

## Build for Mac

Build on macOS to produce a `.app` bundle in `dist/`:

```sh
npm ci
npm run package:mac:arm64  # Apple Silicon
npm run package:mac:x64    # Intel
```

The **Build macOS packages** GitHub Actions workflow can also build downloadable workflow artifacts for both architectures. Before publishing a release, test the actual bundles on supported Macs: launch and sign in, reopen the app, check external links and retry behavior, and test camera, microphone, and notifications. Sign and notarize the builds for distribution, then attach the tested archives to a GitHub release. Automated packaging alone does not establish that Snapchat for Web works in Electron.

## Troubleshooting

- **Can't connect:** Check your connection and whether [Snapchat for Web](https://web.snapchat.com/) works in a supported browser.
- **Camera or microphone unavailable:** Check macOS System Settings > Privacy & Security, as well as Snapchat's own permission prompts. Some web features may not work in an embedded browser.
- **App blocked by macOS:** The local build is unsigned and unnotarized; use a signed, notarized release if available.

Report reproducible problems in [Issues](https://github.com/Alivavi0054/Snapchat-Desktop-Mac/issues). Do not include passwords, session data, or private messages.

---

## License

This project is licensed under the [MIT License](LICENSE).
