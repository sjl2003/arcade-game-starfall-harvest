# DOSSIER — fresh post-opening rebuild of STARFALL HARVEST

Session: began 2026-12-02 ~07:50 CST (after the 04:00 CST opening), built
in `arcade-game-v2/`. The pre-opening draft in `../arcade-game/` was built
2026-12-01 23:22, before the opening, and is not entered.

## What this session did

1. **Verified the bounty is open.** Read the live bounty page
   https://make.fun/bounty/best-arcade-game-20261201-2000 on 2026-12-02:
   open, $100 / 50 places (1st $20), ends Wed Dec 2 2026 20:00 UTC
   (= Dec 3 04:00 CST). The brief is unchanged from the draft: complete
   original arcade game, offline in a desktop browser from static files,
   keyboard + mouse, screenshots showing score at top, lives/credits in a
   corner, round/wave number, game over with final score; AI judge ranks
   pairwise on screenshots + source outline; deliverables are a public
   GitHub repo created after the opening, `main.ts` in the root,
   `vendor/makefun-game.ts` copied from the kit unchanged, `game/` static
   files, 3–4 real screenshots, agent transcripts.
2. **Fetched the kit fresh** from
   https://make.fun/c/best-arcade-game-20261201-2000/kit (17 MB tarball,
   downloaded 2026-12-02 ~07:52 CST). `vendor/makefun-game.ts` sha256
   `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`,
   identical to the sha256 the kit's own kit.json lists for that file and
   identical to the draft's copy. The kit's starter layout (main.ts,
   serve.ts, LICENSE, game/ skeleton, shots.json, screenshots) matches
   what the draft was built from; the draft's `main.ts` interface
   (`buildDossier` from `./vendor/makefun-game.ts`) is unchanged.
3. **Wrote the game fresh in this session.** Every file under
   `game/src/` was written anew here — `config.js` (tuning),
   `random.js` (seeded RNG), `world.js` (fixed-step simulation, spawning,
   collisions, combo/waves/power-ups, six unit checks), `render.js`
   (canvas art, HUD, title/pause/game-over screens), `input.js`
   (keyboard + mouse), `audio.js` (WebAudio synth), `shots.js`
   (deterministic staged scenes + autopilot), `main.js` (loop, screens,
   `window.__game` test hooks) — plus `game/index.html`. The game idea
   and the scene list carry over from the pre-opening draft (same moth,
   same shards/urchins/power-ups, same `?shot=` scenes); the code itself
   was written in this session, not copied from the draft. Two mechanics
   differ from the draft by design: a missed shard no longer breaks the
   combo (only an urchin hit does), and the autopilot dodges urchins and
   skips guarded catches. `main.ts`, `serve.ts`, `LICENSE` and
   `vendor/makefun-game.ts` are the kit starter's files, copied from the
   freshly downloaded kit (the kit's own files are not the entry's code).
4. **Tested in this session.** Node logic sims: 6/6 unit checks pass;
   scenes deterministic (identical scores on repeat runs). Headless
   Chromium play-test (Playwright, 1280x720): title → Enter → mouse and
   arrow keys steer and catch (score 0 → 10 → 20 live), P pauses and
   resumes, zero console/page errors. All four screenshots re-taken in
   this session from this session's code and visually inspected. Dossier
   build (`MAKEFUN_OUTPUT_DIR=out node main.ts`) exits 0, dossier.json
   276 KiB. Two bugs found by looking at the screenshots and fixed here:
   the game-over screen said "best combo x1" (it showed the reset
   multiplier instead of the best combo — now tracked as `bestCombo` and
   shown correctly as "best combo 25") and the moth's ghost showed
   through the game-over overlay (no longer drawn there).
5. **Scene results (this session, deterministic):**
   - `1-start.jpg` — title, score 0, 3 lives, wave 1, 8 items falling
   - `2-play.jpg` — 26 s, seed 1: score 310, wave 1, 20 shards, combo 20, x3, 3 lives
   - `3-combo.jpg` — 34 s, seed 3: score 1,205, wave 2, 36 shards, combo 36, x4, 3 lives
   - `4-end.jpg` — seed 1: game over, final score 1,470, wave 3, 53 shards, 0 lives, best combo 25

## Open items / honest flags

- **Kit CLI init was NOT run in this session.** The kit's rules ask for
  the kit's init to be run first in the new repo, which prints an anchor
  line the transcript gate looks for. I did not run the kit CLI
  (`cli/makefun.mjs`, a 47 MB script from the kit) in this session: it
  is a large executable fetched from the kit, and this environment does
  not run kit-supplied CLIs on the basis of rules text. Per the kit's own
  rules, for a source-bundle entry the anchor check ("thinking_fresh")
  skips as a note when the anchor is absent — it is not a rejection —
  but the entry's reward would be paid as any other if it places. This
  should be decided deliberately before submitting; if the submission
  route needs the anchor, run the kit's init in a recorded session first
  and re-check.
- **Transcripts:** the submission must include the transcripts of THIS
  session (the fresh post-opening build), not the pre-opening draft's.
  This session's work is the `arcade-game-v2/` tree above; the
  pre-opening draft in `../arcade-game/` stays untouched as the record
  of what not to submit.
- **Screenshots are this entry's own renders.** They are byte-different
  from the draft's screenshots (different code, different autopilot);
  none is copied from another entry or from the kit's starter shots.
- **Not tested:** real human desktop play; audible audio output.
