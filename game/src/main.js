// STARFALL HARVEST — the game loop: screens, fixed-step simulation,
// input wiring, and the deterministic ?shot= scenes for screenshots.
import { CFG } from './config.js';
import { newWorld, seedSky, step, unitChecks } from './world.js';
import { render } from './render.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = makeInput(canvas);
const audio = makeAudio();

let world = newWorld(7);
seedSky(world);
let screen = 'title'; // title | playing | paused | over
let best = 0;
let shotMode = false;

function startGame() {
  world = newWorld((Math.random() * 1e9) | 0);
  seedSky(world);
  screen = 'playing';
  audio.unlock();
}

function toTitle() {
  world = newWorld(7);
  seedSky(world);
  screen = 'title';
}

input.onKey = (code) => {
  if (code === 'KeyM') {
    audio.toggleMute();
    return;
  }
  if (screen === 'title' && (code === 'Enter' || code === 'Space')) startGame();
  else if (screen === 'playing' && code === 'KeyP') screen = 'paused';
  else if (screen === 'paused' && code === 'KeyP') screen = 'playing';
  else if (screen === 'over' && (code === 'KeyR' || code === 'Enter' || code === 'Space')) startGame();
};
input.onClick = () => {
  audio.unlock();
  if (screen === 'title') startGame();
  else if (screen === 'paused') screen = 'playing';
  else if (screen === 'over') startGame();
};

// A staged screenshot scene: render one frozen frame, never advance it.
const staged = shotFromUrl(window.location.href);
if (staged) {
  world = staged.world;
  screen = staged.screen;
  shotMode = true;
  render(ctx, world, screen);
} else {
  const DT = 1 / 60;
  let acc = 0;
  let last = performance.now();
  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (screen === 'playing') {
      acc += elapsed;
      let n = 0;
      while (acc >= DT && n < 5) {
        const events = step(world, DT, input);
        for (const e of events) {
          if (e === 'catch') audio.play('catch');
          else if (e === 'comet') audio.play('comet');
          else if (e === 'power') audio.play('power');
          else if (e === 'hit') audio.play('hit');
          else if (e === 'shield') audio.play('shield');
          else if (e === 'wave') audio.play('wave');
          else if (e === 'over') audio.play('over');
        }
        acc -= DT;
        n++;
        if (world.over) {
          screen = 'over';
          best = Math.max(best, world.score);
          break;
        }
      }
      if (n === 5) acc = 0;
    } else if (screen === 'title' || screen === 'over') {
      // The sky keeps twinkling behind the overlays.
      world.time += elapsed;
    }
    render(ctx, world, screen);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Hooks for the headless play-test: read the live state, run the unit
// checks, and (re)start the game from a script.
window.__game = {
  get state() {
    return {
      screen,
      score: world.score,
      combo: world.combo,
      mult: world.mult,
      wave: world.wave,
      shards: world.shards,
      lives: world.lives,
      over: world.over,
      best,
      shotMode,
    };
  },
  start: startGame,
  toTitle,
  unitChecks,
};
