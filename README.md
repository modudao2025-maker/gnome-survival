# GNOME SURVIVAL: Rift Runner

**Play now:** https://modudao2025-maker.github.io/gnome-survival/ (desktop and mobile browsers, Korean / English)

A rift has torn open across space, and the Hollow Legion is pouring through. You are the last **Rift Runner** of the gnome fleet. Survive the swarm, evolve your weapons, defeat each system's master within 15 minutes, and seal the rift before the planet collapses at 26 minutes.

Built for the **Gnome Tavern Hackathon** (Gno.land × DoraHacks).

## What the game is

A survivors-style shooter built with plain HTML5 canvas and JavaScript. It needs no install and no build step.

- **6 star systems**, each with its own map, music, and boss
- **Weapons and accessories:** carry up to 5 weapons and 7 accessories
- **Free weapon evolution:** max out a weapon together with its matching accessory, then open a treasure chest to evolve it
- **Events:** mid-bosses, commanders, rescue transports, meteor invasions, hidden rift sectors with the Portal Lord, and the Phoenix core
- **Mini-games:** Monster Race (at 3 min) and a 1:1 Tetris battle (at 7 min)
- **Meta progression:** hangar of 25+ ships, maintenance shop, daily missions, ranks, and grenades
- **Mobile:** fullscreen landscape mode, touch joystick, and an adjustable battle camera
- **Saves:** local save with JSON export and import

## How Gno.land is used

Gno.land runs the parts of the game where **trust matters**: evolution rules, the account shop, wallet saves, and the leaderboard. The game itself is fully playable without a wallet. All on-chain code lives in [`/realms`](./realms). In the game, open the **⛓ On-chain** tab to see each realm's live status.

```mermaid
flowchart LR
  P[Player · browser] -->|play, no wallet needed| G[GNOME SURVIVAL<br/>HTML5 canvas]
  G -->|public RPC query| E[(evolution realm<br/>evolution rules)]
  G -->|Adena wallet tx| S[(gnomeshop realm<br/>deposit · buy · revive · Save)]
  G -->|Adena wallet tx| R[(gnomerank realm<br/>best run per wallet)]
  S -->|SaveOf / Owns| G
  R -->|Top / RankOf| G
  subgraph Onyx testnet · onyx-1
    E
    S
    R
  end
```

| Realm (Onyx testnet) | What it does | Live |
|---|---|---|
| [`.../evolution`](https://onyx.testnets.gno.land/r/g18c4h2v6pa78pqk2kyvcrm633lty2fxddem4mz6/evolution) | Evolution rule check. The game reads it through a public RPC query before it allows the first blueprint evolution. | ✅ deployed |
| [`.../gnomeshop`](https://onyx.testnets.gno.land/r/g1xdgaqylxtq8jzjc2dfr5vfttcyg53np6tmjxx4/gnomeshop) | Account shop: test-GNOT deposit/withdraw, special ship purchase (`Buy`, `Owns`), revive tokens, attendance, and **wallet save** (`Save` / `SaveOf`, each address stores its own save). 1 G = 1,000,000 ugnot. | ✅ deployed · deposit and purchase tested on-chain |
| [`.../riftrank`](https://onyx.testnets.gno.land/r/g1xdgaqylxtq8jzjc2dfr5vfttcyg53np6tmjxx4/riftrank) | Leaderboard v2: runs opened on-chain (`StartRun`), results checked against chain time (`Submit`), best run per wallet (`Top`, `RankOf`). | see in-game ⛓ tab |
| `.../riftreward` (source in `realms/riftreward`, **not deployed yet**) | Testnet reward pool: `StartRun` → `Claim` (capped by chain time, per-run cap, per-wallet weekly cap, global weekly pool) → `Withdraw` test GNOT above a threshold. Testnet GNOT only, no cash value. | — |
| [`.../gnomerank`](https://onyx.testnets.gno.land/r/g1xdgaqylxtq8jzjc2dfr5vfttcyg53np6tmjxx4/gnomerank) | Leaderboard v1 (fallback): best run per wallet. | ✅ deployed |

- **Wallet:** [Adena](https://adena.app) is a browser extension, so wallet features work in desktop Chrome. On phones the game runs fully without a wallet.
- **Safety:** mainnet is disabled in the client. Only Onyx test GNOT is used. Test GNOT and G have **no cash value**.
- **Honesty:** the game never shows a local calculation or a failed query as an on-chain success. Every write waits until the chain confirms it.
- **Leaderboard v2 (`riftrank`):** with *On-chain ranking run* on, the game opens the run on-chain (`StartRun`) at launch. `Submit` is rejected if the claimed survival time is longer than the real chain time (+30 s) or the kill count is impossible. It is not full anti-cheat (the client still reports the score), but it blocks the easy fakes. If `riftrank` is not deployed, the game falls back to v1 `gnomerank`.

## Tech

- **Client:** a single `index.html` (HTML5 canvas, vanilla JavaScript) plus `/assets` (sprites, music, sound effects, boss videos)
- **Smart contracts:** Gno (`/realms`)
- **Hosting:** GitHub Pages

## Controls

- **PC:** WASD / arrow keys to move, P to pause, G for a grenade. Race: ←→ steer, ↑ gas, Space brake, Shift drift, Ctrl item.
- **Mobile:** touch joystick, on-screen buttons, and a 💣 button.

## Credits

- **Design and direction:** Suno
- **Code:** written with Claude (Anthropic)
- **Art, music, sound, and video:** generated with Higgsfield (paid plan) and Google Gemini for this project

## License

© 2026 Suno. All rights reserved for the game client, art, music and story — public only for playing and judging. The on-chain Gno code in `/realms` is licensed under the GNO Network GPL (Gno.land CLA). See [LICENSE](./LICENSE).

---

### 한국어 요약

**GNOME SURVIVAL: 리프트 러너**는 우주에 열린 대균열에서 쏟아지는 공허 군단을 막아내는 노움 비행단의 마지막 조종사 이야기입니다. 브라우저와 휴대폰에서 바로 플레이할 수 있습니다.

- **그노랜드 연동:** 무기 진화 판정은 Onyx 테스트넷에 배포되어 있습니다. 테스트 GNOT 상점 realm은 소스와 테스트를 포함하고 있으며, Onyx에 배포하는 중입니다.
- **지갑:** 지갑 기능은 PC 크롬의 Adena에서 사용합니다. 휴대폰에서는 지갑 없이 모든 플레이가 가능합니다.
- **저작권:** © 2026 Suno. 무단 복제와 재배포를 금지합니다.
