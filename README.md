# Velvet Aces

Portrait-first, no-limit Texas Hold’em with play chips. Solo play opens on a practice flop. Use **Menu → New solo game** for a fresh shuffle. The first practice decision is untimed. Subsequent turns check automatically after 30 seconds or fold if facing a bet. Blinds are 10/20 with 2,500 starting chips. Toggle explicit bot banter in the menu.

## Home Wi-Fi

Install Node.js 20+ on one computer and run the following from the project directory.

```sh
node server.mjs
```

Open the printed LAN address on each phone on the same Wi-Fi. Allow the computer’s firewall to accept local connections on port 3000 if necessary. Internet access isn't needed once the files and Node are on the host.

1. Tap the Wi-Fi icon, enter a nickname and choose **Host table**.
2. Friends choose **Join** with the four-digit code. The host can add or remove bots before dealing. Each table seats two to four players including bots.
3. The host selects **Deal cards** and starts subsequent hands. Keep the computer awake. A tab reload can resume a seat. Disconnects use the turn timer. Leaving does not transfer host control.

Rooms are held in memory until server shutdown or an hour of inactivity. Use on a trusted network only. The local service uses HTTP and has no account authentication. Do not expose it directly to the internet.

## Offline solo and iPhone

Serve the contents of `public/` over HTTPS or open localhost on the server computer. On iPhone, open the HTTPS page in Safari, choose **Share → Add to Home Screen**, then launch it online once to cache the files. A plain HTTP LAN address supports live play but iOS requires a secure origin to cache the app offline. Reloading solo starts a new practice game.

The static directory works at a subpath such as a future GitHub Pages project site. Static hosting alone cannot run the multiplayer server. Bump the cache version in `public/sw.js` when shipping changed files.

## Checks

Run `node test.mjs` for ranking, side pot, tie, deck integrity and chip conservation checks. No package install or build step is needed. The web client uses local fonts with licenses alongside the font files. WebGL particles are optional and respect reduced motion.
