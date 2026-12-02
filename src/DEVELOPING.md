# Developing GNOME SURVIVAL

The playable game is the single file `index.html` at the repo root (plus `assets/`). It is **built** from the sources in this folder. GitHub Pages serves the repo root, so a push to `main` goes live in 1–2 minutes.

## How the build works

```
src/base.html  ──patch.py──▶  one big HTML (base game + all blocks + embedded art)
                              ──webpack.py──▶  index.html + assets/ (art, music, sfx split out)
```

1. `patch.py` takes `base.html` (the original game) and injects every file in `blocks/` into the main script, just before the line `desc[0]=…`, **in this order**:

   time → view → art → art2 → art3 → touch → mobile → gno → gcoin → equip → deck → fix → battle → world → tune → zone → event → art4 → event2 → roundE → modes → roundF → roundG → roundH → roundI → minigames → roundJ → roundK → roundL → roundM → roundN → roundO → roundP → roundQ → roundR → roundS → roundT → roundU → roundV

   It also applies small text replacements (`rep(...)`) to the base game.
2. `webpack.py` splits embedded images/audio into `assets/` and writes `index.html` with a `build <16 hex>` tag. Check that tag on the live site after each deploy.

> Note: the large art bundles that `patch.py` reads (`art4.json`, `art5.json`, `hf.json`, …) are **not** in this repo; their output is already in `/assets`. For small fixes it is fine to edit a block, rebuild locally with those bundles, or (last resort) edit `index.html` directly and copy the change back into the block.

## The one pattern everything uses

Later blocks change earlier behaviour by wrapping a function:

```js
{const base=finish;finish=function(...a){const res=base(...a);/* extra work */return res}}
```

Rules that keep this safe:
- Never `throw` from a wrapper; wrap extra work in `try{}catch{}` so the base game keeps running.
- New top-level names must be unique across all blocks (a duplicate `const` breaks the whole script). Check with `grep -lw <name> blocks/*.js` and run `node --check` on the built script.
- Save format: key `gnome.rift.v6`. Never change `P` fields without updating import/export (`importGame`, `unpack`). Separate UI settings live in their own keys (`gnome.rift.opts`, `gnome.rift.ui`, `gnome.rift.rank`).

## What lives where (main blocks)

| Block | Area |
|---|---|
| gno, gcoin | Gno.land RPC queries, Adena wallet, G shop |
| roundR | Backup: Google Drive save, share file, wallet save |
| roundS | Leaderboard (device + on-chain), shop step guide |
| roundT | Jackpot "rift vault" cut-scene |
| roundU | Display options, combat log, gravity snare event |
| roundV | Hangar layout (hero + tabs), ⛓ on-chain tab, on-chain ranking run, rookie assist |
| minigames, modes | Monster race, Tetris battle, special modes |
| mobile, touch, view | Mobile controls, fullscreen, camera |

## Tests

`tests/` holds the Playwright checks used before every deploy (paths inside point at the original build machine; adjust `U=` to your built `index.html`):

- `test_flow1` full run flow · `test_save` save/export/import · `test_guest` guest G · `test_swap`, `test_equip` gear · `test_mobile3` touch · `test_view`, `test_zone` camera/zones
- `sim_bot.py` runs a simple bot to see how long a run survives (balance check; the bot is weak, so treat it as a lower bound).

## Deploy checklist

1. Rebuild → `node --check` the extracted script → run the tests.
2. Copy the build into the repo root, commit only the changed files, push `main` (never force-push).
3. Wait ~80 s, confirm the live `build` tag matches.

## After the hackathon (planned clean-up)

The game grew by stacking ~40 wrapper blocks. Before a commercial release:
1. Merge blocks by area into real modules (shop, ranking, hangar UI, events), removing wrappers that only patch earlier wrappers.
2. Move the build to a standard bundler (e.g. Vite) with assets as files from the start.
3. Keep the Playwright tests as the safety net during the merge.
