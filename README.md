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

Gno.land runs the game's rules and value where trust matters. All on-chain code lives in [`/realms`](./realms).

| Realm | What it does | Status |
|---|---|---|
| `gno.land/r/g18c4h2v6pa78pqk2kyvcrm633lty2fxddem4mz6/evolution` | On-chain evolution check for the first blueprint (Pulsar Lance Lv10 + Prism Lens Lv8 → Quasar Trident). The game reads this through a public RPC query before it allows the evolution. | Deployed on **Onyx testnet (onyx-1)** |
| `gnomeshop` | Account shop that holds a test-GNOT deposit, sells special ships (`Buy`), tracks ownership (`Owns`), continue tokens, and attendance. In the game, G represents test GNOT (1 G = 1,000,000 ugnot). | Source and tests included. Onyx deployment in progress |

- **Wallet:** [Adena](https://adena.app) is a browser extension, so wallet features work in desktop Chrome. On phones the game runs fully without a wallet.
- **Safety:** mainnet is disabled in the client. Only Onyx test GNOT is used. Test GNOT and G have **no cash value**.
- **Honesty:** the game never shows a local calculation or a failed query as an on-chain success.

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
