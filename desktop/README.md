# Pocket Kings desktop

Use Node.js 24 and npm from the repository root.

```sh
npm ci
npm test
npm run desktop -- win32 linux
```

Pass a single target to build just that platform. The packager downloads pinned Electron runtimes. For offline packaging after installing dependencies, point ELECTRON_ZIP_DIR at a directory containing the matching official Electron ZIP files verified against their published checksums.

| Target | Folder in release/ | Steam launch executable |
|---|---|---|
| Windows x64 | Pocket Kings-win32-x64 | PocketKings.exe |
| Linux x64 | Pocket Kings-linux-x64 | PocketKings |

Keep the entire folder together. Solo play works offline. The sandboxed renderer loads the bundled game from a local origin. Settings live in Electron's user profile separately from the PWA. F11 toggles fullscreen. Steam distributes desktop updates. No service worker, Steam credentials or Steamworks SDK are required to run the game.

## SteamPipe checklist

1. Obtain a Steamworks app ID and configure separate OS-specific depots, packages and launch options using the executable names above. Test both builds on target systems with ordinary user permissions.
2. Copy steam-preview.vdf to a local file beside it. Replace APP_ID, WINDOWS_DEPOT_ID and LINUX_DEPOT_ID with your numeric IDs. Run SteamCMD with your authorized build account and use `run_app_build "/absolute/path/to/your-copy.vdf"`. Keep credentials outside this repository.
3. Preview mode generates manifests and logs without uploading. Check the file lists under release/steam-output. Each depot should include only its own runtime with the executable at its root.
4. For a private test upload, change Preview to 0 in your local copy and repeat the command. Assign the build to a private beta branch in Steamworks. Test fresh installs, updates, offline launches, sound, multiplayer, fullscreen and overlay interaction on each platform.
5. Before public release, verify commercial rights for all portraits, third-party art and recordings, including The Pimp’s adapted portrait and the Italian Brainrot assets. Review simulated gambling and optional cash bookkeeping, age ratings, content disclosures including AI use, networking privacy, signing and store review requirements. These development packages are unsigned and do not implement Steam achievements, cloud saves or matchmaking.
