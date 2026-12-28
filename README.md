# <img src="public/kings.svg" width="48" alt=""> Pocket Kings

Portrait-first, no-limit Texas Hold’em with play chips. Each hand starts pre-flop with a fresh Fisher–Yates shuffle using Web Crypto. The first dealer is random and the button rotates thereafter. Bots see their own cards and public information only. Turns check automatically after 30 seconds or fold if facing a bet. Blinds are 10/20 with 2,500 starting chips. Bot banter contains explicit language.

In solo Italian Brainrot, use **Menu → Choose opponents** to select one of three lineups with nine player handles. A new solo game rotates lineups. Fold with the button or swipe the cards upward. When every remaining player is a bot, the hand resolves immediately using the original deck. Review decisions under **Hand history**.

## Screenshots

<p align="center">
  <img src="docs/screenshots/deal.png" width="38%" alt="Gloved dealer pitching the second round of cards on a phone">
  <img src="docs/screenshots/portrait.png" width="38%" alt="Portrait table with hole cards, the flop and the betting controls">
</p>

![Desktop table showing the same flop and a sidebar with each player's actions](docs/screenshots/desktop.png)

## Play from phones

Open [Pocket Kings](https://kallesi.github.io/Pocket-Kings/) on each device. Use **Menu → Table style** to pick Italian Brainrot (default), 东北大乱斗 or Bompton After Dark. This is a local preference. Poker rules stay the same.

1. Connect the phones to the same Wi-Fi and tap the Wi-Fi icon. One player selects **Host on this device**. Share the seven-character room code privately. Friends enter it and select **Join**.
2. With no internet, launch the previously cached PWA. Choose **Create offline invite** on the host. Send the entire invitation privately to one friend, for example via AirDrop in a note. They choose **Pair with an invite**, paste it and return the generated reply. The host pastes the reply and taps **Connect**. Repeat for each friend.
3. Once all seats are linked, the host can fill any remaining seats with bots and deal. Players can use chat from the lobby and table. The desktop sidebar shows hand actions and chat. The last 40 chat entries are kept in room memory, including for players joining between hands.
4. Keep at least one device awake with the game in the foreground. The game requests a screen wake lock where supported. If the host leaves, another connected player takes over and gets a new room code. Completed hands keep their payouts. An interrupted hand is refunded and redealt because guests never receive the deck. A bot fills a departed seat during play. A friend can replace a bot between hands.

**Network and trust model.** Short codes use the public PeerJS Cloud service for signaling, which requires internet and reveals connection metadata to that service. The game and chat use direct WebRTC data channels without a relay. Browsers cannot enumerate nearby devices, and a code is not a Wi-Fi membership check. Only share codes and pairing data with trusted friends. The current host runs the game and has access to the private deck. This is casual play, with no protection against a modified host. The game never asks for camera or mic access.

Use a network that permits direct connections. Guest Wi-Fi isolation, VPNs and browsers that block local WebRTC can prevent both pairing methods. A disconnected device may be replaced after 9 seconds. A partition can split the room into independent games. Closing all tabs ends the session. Refreshing a peer tab leaves that seat. There is no always-on server or cloud save.

## Development

The client uses TypeScript, Preact and Vite. The table components live in `src/table.tsx`. WebGL and card animations run independently of component updates. The browser loads PeerJS when a player uses room codes. The production service worker caches that library alongside the game so manual pairing and solo play remain available offline.

Use Node.js 22.12 or newer and run `npm ci`. Use `npm run dev` for the Vite development server. Test offline behavior against the production build. Publish the contents of `dist/` at the site root or a subpath such as `/Pocket-Kings/`.

## Optional local Node server

After installing the dependencies, run the following from the project directory.

```sh
npm run build
npm start
```

Open the printed LAN address on each phone on the same Wi-Fi. Allow the computer’s firewall to accept local connections on port 3000 if necessary. Internet access isn't needed once the files and Node are on the host.

1. Tap the Wi-Fi icon, choose **Use local Node server**, enter a nickname and choose **Host table**.
2. Friends choose **Use local Node server** and **Join** with the four-digit code. The host can add or remove bots before dealing. Each table seats two to four players including bots.
3. The host selects **Deal cards** and starts subsequent hands. Keep the computer awake. A tab reload can resume a seat. Disconnects use the turn timer. Leaving does not transfer host control.

Rooms are held in memory until server shutdown or an hour of inactivity. Use on a trusted network only. The local service uses HTTP and has no account authentication. Do not expose it directly to the internet.

## Offline solo and iPhone

Serve the contents of `dist/` over HTTPS or open localhost on the server computer. On iPhone, open the HTTPS page in Safari, choose **Share → Add to Home Screen**, then launch it online once to cache the files. A plain HTTP LAN address supports live play but iOS requires a secure origin to cache the app offline. Reloading solo starts a new game.

The static directory works at a subpath such as GitHub Pages. Direct peer play runs from the static site. The optional Node server is a separate fallback. The build generates a cache version from the service worker and compiled files.

## Checks

Run `npm test` for ranking, side pot, tie, deck integrity and chip conservation checks. The same command checks privacy, chat and failover with in-memory connections. The production build runs TypeScript checks before bundling. The bundled PeerJS 1.5.5 client is covered by `public/peerjs-LICENSE.txt`. The web client uses local fonts with licenses alongside the font files. WebGL particles are optional and respect reduced motion.

## Italian Brainrot portrait credits

The game uses the Wikimedia Commons thumbnails identified as public domain in [Awesome Italian Brainrot](https://github.com/balaboom123/awesome-italian-brainrot/blob/main/characters.json). Individual source pages and contributor credits follow.

- [Tralalero Tralala](https://commons.wikimedia.org/wiki/File:Tralalero_Tralala.webp) — @amoamimandy.1a
- [Tung Tung Tung Sahur](https://commons.wikimedia.org/wiki/File:Tung_tung_tung_sahur.webp) — @noxaasht
- [Bombardiro Crocodilo](https://commons.wikimedia.org/wiki/File:Bombardiro_Crocodillo.jpg) — @armenjiharhanyan
- [Brr Brr Patapim](https://commons.wikimedia.org/wiki/File:Brr_brr_patapim.jpg) — Unknown (TikTok anonymous users)
- [Trippi Troppi](https://commons.wikimedia.org/wiki/File:Trippi_Troppi2.webp) — Unknown author (Commons)
- [Ballerina Cappuccina](https://commons.wikimedia.org/wiki/File:Ballerina_Cappucina.webp) — Unknown (TikTok anonymous users)
- [Cappuccino Assassino](https://commons.wikimedia.org/wiki/File:Cappucino_assasino.webp) — Published by user alexey_pigeon
- [Chimpanzini Bananini](https://commons.wikimedia.org/wiki/File:ChimpanziniBananini.webp) — Unknown (TikTok anonymous users)
- [Bombombini Gusini](https://commons.wikimedia.org/wiki/File:Bombini_Gusini.webp) — Unknown (TikTok anonymous users)
