// STARFALL HARVEST — everything drawn on the canvas: the neon night sky,
// the moth, the falling things, and the HUD the screenshots must show.
import { CFG } from './config.js';

function starPath(ctx, x, y, r, points = 4) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.38;
    const a = (i * Math.PI) / points - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, CFG.height);
  g.addColorStop(0, CFG.skyTop);
  g.addColorStop(0.55, CFG.skyMid);
  g.addColorStop(1, CFG.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CFG.width, CFG.height);

  // Twinkling background stars.
  for (const s of world.sky) {
    const a = 0.35 + 0.45 * Math.abs(Math.sin(world.time * 1.5 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#cfe4ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The moon, top right of the sky.
  ctx.fillStyle = '#f5edd0';
  ctx.beginPath();
  ctx.arc(1130, 96, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CFG.skyMid;
  ctx.beginPath();
  ctx.arc(1116, 86, 9, 0, Math.PI * 2);
  ctx.arc(1142, 106, 6, 0, Math.PI * 2);
  ctx.fill();

  // The meadow the moth flies over.
  ctx.fillStyle = '#122b1e';
  ctx.fillRect(0, CFG.groundY, CFG.width, CFG.height - CFG.groundY);
  ctx.fillStyle = '#1d4a2f';
  for (let x = 0; x < CFG.width; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, CFG.groundY);
    ctx.lineTo(x + 8, CFG.groundY - 14 - ((x * 7) % 13));
    ctx.lineTo(x + 16, CFG.groundY);
    ctx.fill();
  }
}

function drawMoth(ctx, world) {
  const m = world.moth;
  const blink = world.time < world.invulnUntil && Math.floor(world.time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const t = world.time;

  // Glow of the lantern the moth carries.
  const glow = ctx.createRadialGradient(m.x, m.y, 4, m.x, m.y, 70);
  glow.addColorStop(0, 'rgba(255, 220, 120, 0.55)');
  glow.addColorStop(1, 'rgba(255, 220, 120, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(m.x, m.y, 70, 0, Math.PI * 2);
  ctx.fill();

  // Wings, flapping.
  const flap = Math.sin(t * 14) * 0.5;
  ctx.fillStyle = '#e8c9ff';
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(m.x, m.y - 4);
    ctx.rotate(side * (0.5 + flap * 0.35));
    ctx.beginPath();
    ctx.ellipse(side * 20, -8, 22, 13, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b98cff';
    ctx.beginPath();
    ctx.ellipse(side * 20, -8, 10, 6, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#e8c9ff';
  }

  // Body and head, with two bright eyes.
  ctx.fillStyle = '#5b3a8c';
  ctx.beginPath();
  ctx.ellipse(m.x, m.y + 2, 9, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(m.x - 3.5, m.y - 8, 2.4, 0, Math.PI * 2);
  ctx.arc(m.x + 3.5, m.y - 8, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawItem(ctx, item) {
  const { x, y } = item;
  if (item.kind === 'shard') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(item.spin);
    ctx.fillStyle = '#8ef2ff';
    starPath(ctx, 0, 0, item.r + 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    starPath(ctx, 0, 0, item.r * 0.45);
    ctx.fill();
    ctx.restore();
  } else if (item.kind === 'comet') {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(255, 200, 80, 0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(0, -8);
    ctx.stroke();
    ctx.fillStyle = '#ffd94d';
    starPath(ctx, 0, 0, item.r + 5);
    ctx.fill();
    ctx.fillStyle = '#fff6c9';
    starPath(ctx, 0, 0, item.r * 0.5);
    ctx.fill();
    ctx.restore();
  } else if (item.kind === 'urchin') {
    ctx.fillStyle = '#241a33';
    ctx.beginPath();
    ctx.arc(x, y, item.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96bff';
    ctx.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + item.spin;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * item.r * 0.7, y + Math.sin(a) * item.r * 0.7);
      ctx.lineTo(x + Math.cos(a) * (item.r + 9), y + Math.sin(a) * (item.r + 9));
      ctx.stroke();
    }
    ctx.fillStyle = '#ff5f7a';
    ctx.beginPath();
    ctx.arc(x - 5, y - 3, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 5, y - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'power') {
    const colours = { magnet: '#ff5fa2', shield: '#4dd7ff', flare: '#ffd94d' };
    const glyphs = { magnet: '◉', shield: '⛨', flare: '✦' };
    ctx.fillStyle = colours[item.power] || '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14102a';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyphs[item.power] || '?', x, y + 1);
  }
}

function drawHud(ctx, world) {
  ctx.textBaseline = 'alphabetic';
  // Score across the top.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SCORE ${world.score.toLocaleString('en-US')}`, CFG.width / 2, 44);
  // Combo multiplier under the score.
  if (world.mult > 1) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`COMBO x${world.mult}  (${world.combo})`, CFG.width / 2, 72);
  }
  // Wave and progress, top left.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8ef2ff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`WAVE ${world.wave}`, 24, 44);
  const inWave = world.shards % 25;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(24, 54, 150, 8);
  ctx.fillStyle = '#8ef2ff';
  ctx.fillRect(24, 54, (150 * inWave) / 25, 8);
  // Lives as hearts, top right.
  ctx.textAlign = 'right';
  ctx.font = '28px sans-serif';
  const hearts = '♥'.repeat(Math.max(0, world.lives)) + '♡'.repeat(Math.max(0, 3 - world.lives));
  ctx.fillStyle = '#ff5f7a';
  ctx.fillText(hearts, CFG.width - 24, 46);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('LIVES', CFG.width - 24, 70);
  // Power-up timers, bottom left.
  ctx.textAlign = 'left';
  ctx.font = 'bold 18px sans-serif';
  let py = CFG.height - 24;
  if (world.time < world.magnetUntil) {
    ctx.fillStyle = '#ff5fa2';
    ctx.fillText(`◉ MAGNET ${Math.ceil(world.magnetUntil - world.time)}s`, 24, py);
    py -= 26;
  }
  if (world.time < world.flareUntil) {
    ctx.fillStyle = '#ffd94d';
    ctx.fillText(`✦ FLARE ${Math.ceil(world.flareUntil - world.time)}s`, 24, py);
    py -= 26;
  }
  if (world.shield) {
    ctx.fillStyle = '#4dd7ff';
    ctx.fillText('⛨ SHIELD', 24, py);
  }
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(8, 8, 28, 0.72)';
  ctx.fillRect(0, 0, CFG.width, CFG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = accent || '#ffd94d';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(title, CFG.width / 2, 270);
  ctx.fillStyle = '#ffffff';
  ctx.font = '26px sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, CFG.width / 2, 340 + i * 42));
}

export function render(ctx, world, screen) {
  drawSky(ctx, world);
  for (const item of world.items) drawItem(ctx, item);
  if (screen === 'playing' || screen === 'paused') drawMoth(ctx, world);
  if (world.caughtFlash > 0) {
    ctx.fillStyle = `rgba(142, 242, 255, ${world.caughtFlash * 0.12})`;
    ctx.fillRect(0, 0, CFG.width, CFG.height);
  }
  if (world.hitFlash > 0) {
    ctx.fillStyle = `rgba(255, 60, 90, ${world.hitFlash * 0.22})`;
    ctx.fillRect(0, 0, CFG.width, CFG.height);
  }
  drawHud(ctx, world);

  if (screen === 'title') {
    overlay(ctx, 'STARFALL HARVEST', [
      'Pip the lantern moth harvests falling star-shards.',
      'Dodge the spiky void urchins — three hits and the night ends.',
      'Mouse or arrow keys / WASD to fly · P pauses · M mutes',
      'Press ENTER or click to start',
    ]);
    // A moth of its own on the title screen, below the instructions.
    drawMoth(ctx, { ...world, moth: { x: CFG.width / 2, y: 545 } });
  } else if (screen === 'paused') {
    overlay(ctx, 'PAUSED', ['Press P or click to keep playing'], '#8ef2ff');
  } else if (screen === 'over') {
    overlay(ctx, 'GAME OVER', [
      `FINAL SCORE  ${world.score.toLocaleString('en-US')}`,
      `Wave ${world.wave}  ·  ${world.shards} shards caught  ·  best combo ${world.bestCombo}`,
      'Press R or click to play again',
    ], '#ff5f7a');
  }
}
