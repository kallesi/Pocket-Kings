# <img src="public/kings.svg" width="48" alt=""> Pocket Kings

Portrait-first, no-limit Texas Hold’em with play chips. Each hand starts pre-flop with a fresh Fisher–Yates shuffle using Web Crypto. The first dealer is random and the button rotates thereafter. Bots see their own cards and public information only. Solo play is untimed. Multiplayer turns check automatically after 30 seconds or fold if facing a bet. The default blinds are 1/2 with 200 starting chips. Some table styles include explicit language.

**Check** costs nothing. **Call** shows the extra chips required after your current bet, capped at your remaining stack. A **FLOP** title introduces the first three community cards.

At showdown, each remaining player’s cards enlarge and turn over at their seat, clockwise, with their hand rank below. Tap **Skip reveal** to jump to the winner. The result shows your net chip change, including side pots and refunds. Folded players go straight to the table result.

## The Red Toolbox

Helsinki, 1996. Mum has just won the same Volvo for the third time this month. Knock on the garage shutter and pull up a stool. The optional practice hand uses a fixed deal to teach the blinds, betting, community cards and showdown. Choose **Notebook → Replay prologue** to revisit it without losing a saved game.

**Story Mode** follows a garage family through 24 elimination tournaments. Start in Helsinki and travel through Kuopio, Compton, Naples, Harbin, Macau and Monte Carlo before boarding a yacht. Table sizes, starting stacks, blind intervals and opponent behaviour change along the way. A busted player is out for the tournament. Take all the chips to advance. If you bust, retry that table with a fresh deal. There are no rebuys.

The 24 chapters unfold in English or simplified Chinese. A hand can trigger a conversation, a memory or an object to inspect. The table pauses during these scenes. Dismiss the scene to return to the same hand. Each response before a tournament sets the opponent style and blind schedule. Open **Table rules & receipt** for details. Win an optional hand challenge to collect a receipt. Six receipts change part of the ending. **Notebook** keeps the conversations and receipts through retries. [Story design and research](docs/story-design.md)

The story saves on this device after each action. Return through **Main menu → Story Mode**. To start over, choose **Story Mode → Reset story** and confirm. This clears only the story checkpoint, choices and receipts on this device. The tour starts at Drunk difficulty and builds to Regular. The 15-hour target assumes roughly 1,080 hands at 50 seconds each. Actual time depends on folding, knockouts and retries.

<p align="center">
  <img src="docs/screenshots/prologue.png" width="31%" alt="The Red Toolbox opening">
  <img src="docs/screenshots/story.png" width="31%" alt="A rainy October night at the garage">
  <img src="docs/screenshots/lesson.png" width="31%" alt="Mum explains two full houses">
  <img src="docs/screenshots/cnstory.png" width="31%" alt="The prologue in simplified Chinese">
  <img src="docs/screenshots/choice.png" width="31%" alt="Choosing between two promises">
  <img src="docs/screenshots/interlude.png" width="31%" alt="Axel remembers a dented biscuit tin during a hand">
</p>

The story and its encounters are fiction. The sauna boss is a fictional appearance by Simo Häyhä. The separate North Korea theme is political satire with non-graphic execution notices in solo games. These notices do not apply to multiplayer. The Pimp’s portrait was adapted from supplied artwork. Verify commercial rights before distribution.

## Free play

Choose **Solo game** to deal the first hand. **Menu → Main Menu** pauses solo play. Choose **Resume** to continue while the app stays open, or **New Game** to replace the paused game after confirmation. **Menu → Quit Game** discards the solo game and keeps your settings. In multiplayer, quitting leaves the table without settling the bank.

Use **Settings → Solo bots** to choose 1–9 opponents. Three is the default. Changes apply when starting or restarting a game. **Local Multiplayer** supports up to nine human players and up to nine bots, with ten seats in total. At tables with five or more seats, players sit around the oval rail. The player taking a turn leans forward, and your cards lift when it’s your turn.

**Settings → Difficulty** controls judgement. Drunk chases too many losing hands. Casual makes occasional mistakes and is the default. Regular uses the full odds estimate.

**Settings → Aggression** sets every bot at once. Conservative folds more marginal hands and bluffs rarely. Balanced is the default. Bluffy bets more often with weak hands and calls wider. Save to apply the choice to upcoming decisions. In multiplayer the host controls the style, which survives a host switch.

The WebAssembly evaluator ranks live hands and samples 32, 128 or 512 outcomes per decision at the three levels, capped at 96 when fast-forwarding. They estimate pot share against random unseen cards, then weigh price, position and betting pressure. The simulation cannot see the deal deck or other hands. A heuristic fallback handles unavailable WebAssembly.

In solo Italian Brainrot, use **Settings → Choose opponents** to select one of three lineups with nine player handles. Fold with the button or swipe the cards upward. When every remaining player is a bot, the hand resolves immediately using the original deck. Review decisions under **Hand history**.

Garage is the default for new players. Casino remains available. Change it in **Settings → Table style**. Existing saved choices are preserved.

## Screenshots

<p align="center">
  <img src="docs/screenshots/home.png" width="30%" alt="Pocket Kings launch menu with solo play, local multiplayer and settings">
  <img src="docs/screenshots/deal.png" width="30%" alt="Gloved dealer pitching the second round of cards on a phone">
  <img src="docs/screenshots/portrait.png" width="30%" alt="Portrait table with hole cards, the flop and the betting controls">
</p>

Rotate your phone during a hand to put the menu on the left and betting controls on the right. Your cards and selected raise stay in place.

<img src="docs/screenshots/casino.png" width="32%" alt="Casino table with Mia, Frank and Marcus">
<img src="docs/screenshots/showdown.png" width="32%" alt="Showdown with face-up hands and ranks at each seat">

![Landscape phone table with the flop and side controls](docs/screenshots/landscape.png)

## Desktop

[Build for Windows, Linux and SteamPipe](desktop/README.md). Use **F** to fold, **C** to check or call, **R** to open the raise controls, **N** for the next hand and **Esc** for the menu.

![Desktop launch screen](docs/screenshots/desktop-home.png)

![Desktop table with the action feed grouped by street](docs/screenshots/desktop.png)

## Macau ’88

Choose **Settings → Table style → Macau ’88**, then tap **Save**. Nine big personalities trade wisecracks at a neon-lit 1980s Macau table. The portraits and background are original artwork cached for offline play.

<p>
  <img src="docs/screenshots/macau.png" width="32%" alt="Macau ’88 launch screen overlooking the harbour">
  <img src="docs/screenshots/macau-table.png" width="32%" alt="Macau ’88 poker table with three local rivals">
</p>

## Settings

Perkele plays Finnish humppa. Garage, Casino, Yacht and North Korea share the lounge loop. Italian Brainrot has a spooky music-box mix with warm bass and the source recording’s original timing, Macau ’88 has retro funk, Dongbei has a playful folk groove and Bompton has laid-back West Coast funk. Music starts on your first interaction and works offline. The speaker button mutes both music and effects and restores your previous mix. On supported iPhones the game requests a playback audio session, which can pause audio from another app. After an interruption, tap once to resume. Media volume and system audio routing remain under device control.

Open **Settings** from the main menu or the table to change background music, sound effects, table style, solo Italian Brainrot opponents and blinds. Tap **Save** to apply your changes on this device. **Cancel** or **×** discards your edits. Open **How to play** from the main menu or the table for rules and hand rankings. Changing the lineup here keeps a paused solo hand intact.

Set the small and big blinds independently in whole chips. The big blind must exceed the small blind. Tap **Save** to remember the pair on this device. To restore 1/2, tap **Reset to 1 / 2** and save.

**Local Multiplayer** shows the same saved settings. The next solo hand and new rooms you host use these values. Everyone sees the host’s blinds in the lobby. The host can change them under **Edit blinds** until the first deal. After that they stay fixed, including after rebuys and host changes. Joining a room leaves your local preferences intact. A new game’s starting stack defaults to 200 chips or the big blind, whichever is higher.

## Play from phones

Open [Pocket Kings](https://kallesi.github.io/Pocket-Kings/) on each device. Use **Settings → Language** to choose English or simplified Chinese for menus, story captions, quick chat and bot dialogue. Player messages are shown as sent. Use **Settings → Table style** for the setting and cast. Poker rules stay the same.

Tap **×** to close the lobby and stay seated. Reopen it with the room code on the main menu or the multiplayer button at the table. When the host deals, the shared table opens automatically. Choose **Leave table** to disconnect.

1. Connect the phones to the same Wi-Fi or join the host phone’s personal hotspot. Turn on the hotspot first, keep the host game open and tap **Local Multiplayer**. One player selects **Host → Create room**. Share the seven-character room code privately. Friends choose **Join**, enter the code and select **Join room**.
2. With no internet, launch the previously cached PWA. Choose **Create offline invite** on the host. Send the entire invitation privately to one friend, for example via AirDrop in a note. They choose **Join → Pair with an invite**, paste it and return the generated reply. The host pastes the reply and taps **Connect**. Repeat for each friend.
3. If guests can reach the host but the hotspot isolates them from each other, wait eight seconds. Play can continue through the host. Keep that phone connected and in the foreground because automatic migration needs backup links between guests. Once the lobby enables **Deal cards**, the host can fill any remaining seats with bots and deal. Players can use chat from the lobby and table. The desktop sidebar shows hand actions and chat. The last 40 chat entries are kept in room memory, including for players joining between hands.
4. Keep at least one device awake with the game in the foreground. The game requests a screen wake lock where supported. If the host leaves with all backup links active, another connected player takes over and gets a new room code. Completed hands keep their payouts. An interrupted hand is refunded and redealt because guests never receive the deck. A bot fills a departed seat during play. A friend can replace a bot between hands.

**Network and trust model.** Short codes use the public PeerJS Cloud service for signaling, which requires internet and reveals connection metadata to that service. The game and chat use encrypted WebRTC data channels. Room codes use PeerJS’s default STUN and TURN configuration for address discovery and relay fallback, which can use mobile data and expose connection metadata. Relay availability depends on the provider. Offline invites use local connections and require the hotspot to allow communication with the host. Browsers cannot enumerate nearby devices, and a code is not a Wi-Fi membership check. Only share codes and pairing data with trusted friends. The current host runs the game and has access to the private deck. This is casual play, with no protection against a modified host. The game never asks for camera or mic access.

Use a network that permits direct connections. Guest Wi-Fi isolation, VPNs and browsers that block local WebRTC can prevent both pairing methods. A disconnected device may be replaced after 9 seconds. A partition can split the room into independent games. Closing all tabs ends the session. Refreshing a peer tab leaves that seat. There is no always-on server or cloud save.

## Group buy-ins and rebuys

<img src="docs/screenshots/balances.png" align="right" width="190" alt="Final balances after a €5 buy-in and one rebuy">

The host sets the starting stack before dealing. The default is 200 chips. Leave **€ per buy-in** blank for chips only, or enter a value to display the equivalent in euros. Pocket Kings tracks a score and never collects or transfers money.

After a hand pays out, a player with zero chips can confirm **Rebuy** for another full starting stack. There is no rebuy limit. A player can also sit out until a later hand. The host can deal when at least two seats are funded, including lobby bots that rebuy automatically.

Open **Bank** between hands or **Menu → Table bank** at any time. The host selects **End session** and confirms. If a hand is underway, it finishes first. Everyone sees the same final ledger. Save it before leaving the room.

**Net chips = final stack − (1 + rebuys) × starting stack.** For example, with 200 chips per €10 buy-in, two rebuys and 720 chips left, the net is +120 chips or +€6. Fractional cents are distributed by largest remainder so the full table balances.

Use human-only tables for a balance among friends. Bots have their own results. In peer play a bot takes over a disconnected seat and continues playing its stack, but cannot borrow for that person. If another player replaces the seat, its previous result is recorded separately and the newcomer starts with a fresh buy-in.

<br clear="right">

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

1. Tap **Local Multiplayer**, choose **Use local Node server**, enter a nickname and choose **Host table**.
2. Friends choose **Use local Node server** and **Join** with the four-digit code. The host can add or remove bots before dealing. The same ten-seat limit applies.
3. The host selects **Deal cards** and starts subsequent hands. Keep the computer awake. A tab reload can resume a seat. Disconnects use the turn timer. Leaving does not transfer host control.

Rooms are held in memory until server shutdown or an hour of inactivity. Use on a trusted network only. The local service uses HTTP and has no account authentication. Do not expose it directly to the internet.

## Offline solo and iPhone

Open **Settings → Update App** while online to check for a new release. Once the download finishes, tap **Reload App** to use it. Finish your game and save any settings first. You can also close Settings and use the update the next time you open the app.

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
