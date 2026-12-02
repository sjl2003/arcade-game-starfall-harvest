# STARFALL HARVEST — make.fun arcade-game entry (fresh post-opening build)

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/sjl2003/arcade-game-starfall-harvest/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/sjl2003/arcade-game-starfall-harvest/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

Bounty: **Make the best arcade game** — [https://make.fun/bounty/best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000)
- Opened Wed 2026-12-02 04:00 CST, ends Thu 2026-12-03 04:00 CST (page: "Ends Wed, Dec 2, 2026, 8:00 PM UTC")
- $100 total, 50 paid places: 1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6th–14th $2, 15th–50th $1
- Account: @sjl2003 (make.fun), Backpack wallet 9eyF...ZzyK already linked
- **This folder is the fresh post-opening rebuild.** The build session began
  2026-12-02 ~07:50 CST, after the opening. A pre-opening draft of the same
  game exists in `../arcade-game/` (built 2026-12-01 23:22, before the
  opening) and was **not** submitted; the kit's rules say a session that
  began before the opening cannot be entered, so this folder was built
  anew in this session (see DOSSIER.md for exactly what was written here
  and what came from the kit).
- Kit: fetched fresh in this session from
  https://make.fun/c/best-arcade-game-20261201-2000/kit (17 MB tarball).
  `vendor/makefun-game.ts` is the kit's copy, unchanged
  (sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`,
  matching the sha256 listed in the kit's own kit.json).

## The game

**Starfall Harvest** — Pip, a little lantern moth, harvests falling star-shards
and dodges spiky void urchins under a neon night sky. Original idea, art and
sounds (everything is drawn in code on canvas; all sound is synthesised with
WebAudio — no image, audio or font files, no network request, no copy of any
commercial game).

- Move with the mouse or arrow keys / WASD. Catch shards to build a combo
  (multiplier up to x5, +1 every 10 catches), golden comets are worth 60 x multiplier.
- Power-ups: ◉ Magnet (pulls shards in, 8 s), ⛨ Shield (absorbs one hit),
  ✦ Lantern Flare (slows falling things to 45% for 5 s).
- 3 lives; a hit costs a life, resets the combo, and grants 2 s of
  invulnerability. Every 25 shards the wave rises: faster falls, more urchins.
- HUD (drawn on every screen): **SCORE** across the top, **WAVE** + progress
  top-left, **LIVES** hearts top-right, combo multiplier under the score,
  power-up timers bottom-left. Game over shows the final score, wave reached,
  shards caught, and best combo — press R or click to play again. P pauses, M mutes.
- Deterministic screenshot scenes: `?shot=start|play|combo|end&seed=N` stages
  a fixed scene with a seeded RNG and an autopilot (see `game/src/shots.js`),
  so the same seed always renders the same frame.

## Layout (what goes into the GitHub repo)

| path | note |
|---|---|
| `main.ts` | The kit starter's main.ts, unchanged: Node 22, stdlib only, copies `game/` + `screenshots/` to `/output`, writes `dossier.json` with `buildDossier` from the vendored library |
| `vendor/makefun-game.ts` | kit copy, unchanged (sha256 above) |
| `game/index.html` | opens in desktop Chrome and plays; loads only files under `game/` |
| `game/src/*.js` | written fresh in this session: `config`, `random` (seeded RNG), `world` (fixed-step simulation + unit checks), `render` (canvas art + HUD), `shots` (autopilot scenes), `audio` (WebAudio synth), `input`, `main` (loop + screens) |
| `screenshots/1-start.jpg` … `4-end.jpg` | real renders of this session's code (1280x720 JPEG, see below) |
| `shots.json` | the four `?shot=` scenes the screenshots were taken from |
| `serve.ts` | the kit starter's dev-only static server (`node serve.ts` → http://localhost:8080) |
| `LICENSE` | the kit starter's LICENSE (MIT) |
| `DOSSIER.md` | what this session did, file by file |

## How to run

```
node serve.ts            # serves game/ on http://localhost:8080
# open http://localhost:8080 in desktop Chrome and play
```

Build the submission bundle locally (what the grader runs):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# out/ then holds game/, screenshots/, dossier.json
```

## Test results (this session, 2026-12-02 morning)

- **Logic simulation (Node, no browser):** all four `?shot=` scenes staged
  with the seeded autopilot, each deterministic (identical scores on repeat
  runs): start = title, score 0, 3 lives, wave 1, 8 items falling;
  play (26 s, seed 1) = score 310, wave 1, 20 shards, combo 20, x3, 3 lives;
  combo (34 s, seed 3) = score 1,205, combo 36, x4, wave 2, 3 lives;
  end (seed 1) = game over, final score 1,470, wave 3, 53 shards, 0 lives,
  best combo 25, after 77 s of play.
  Six mechanics unit checks pass (also in the browser): catch +10/combo+1,
  urchin hit −1 life and combo reset, shield absorbs a hit, 25th shard
  raises the wave, last life + urchin ends the game, movement clamps inside
  the field.
- **Browser play-test:** played in headless Chromium (Playwright) at
  1280x720: title → Enter starts the game, mouse movements and arrow keys
  steer the moth and catch shards (score 0 → 10 → 20 in live play),
  P pauses (PAUSED overlay verified) and resumes; the four `?shot=` scenes
  render with **zero console errors**; screenshots are real renders of this
  code (see `screenshots/`, all 1280x720 JPEG, 39–65 KiB each). I visually
  inspected all four: score at top, lives hearts top-right, wave top-left,
  game over with final score 1,470.
- **Dossier build:** `MAKEFUN_OUTPUT_DIR=out node main.ts` exits 0 and
  writes `out/dossier.json` (276 KiB, cap 1.5 MiB); `game/` is plain files,
  29.7 KiB total, no network references; `game/index.html` is 545 bytes.
- **Not tested:** real human play with a mouse on a desktop (the autopilot
  and the headless runs stand in for it); audio (headless Chromium has no
  audible output — the synth code paths run, no errors in the console).

## What is still needed to submit

1. **Create a GitHub repo under @sjl2003** (after the opening — this
   folder's contents: `main.ts`, `vendor/`, `game/`, `screenshots/`,
   `shots.json`, `serve.ts`, `LICENSE`, `README.md`, `DOSSIER.md`).
2. **Upload the building-agent transcripts from THIS session** with the
   submission (the transcripts of the fresh post-opening session, not the
   pre-opening draft's). See DOSSIER.md for the one open item: the kit's
   CLI init was not run in this session, so the transcripts carry no kit
   init anchor line — per the kit's rules that check skips as a note
   rather than a rejection, but it is flagged here so it can be decided
   deliberately before submitting.
3. **Submit via make.fun** before the Dec 3 04:00 CST deadline. At most 10
   submissions per entrant per UTC day, 20 total; the most recent before
   the deadline is the final entry.
4. Do NOT log in to make.fun from here — the submission step uses Lee's
   @sjl2003 account.
