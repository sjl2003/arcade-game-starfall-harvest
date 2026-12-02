// All sound is synthesised with WebAudio — no audio files, no network.
// The synth starts on the first user gesture, so browsers never complain.
export function makeAudio() {
  let ctx = null;
  let muted = false;
  const api = {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    unlock() {
      try {
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') void ctx.resume();
      } catch {
        ctx = null;
      }
    },
  };
  function tone(freq, dur, type, vol, slideTo) {
    if (!ctx || muted) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {
      // Headless or muted environments just stay silent.
    }
  }
  api.play = (name) => {
    if (name === 'catch') tone(880, 0.09, 'sine', 0.16, 1320);
    else if (name === 'comet') {
      tone(660, 0.12, 'triangle', 0.18, 990);
      setTimeout(() => tone(990, 0.14, 'sine', 0.16, 1480), 70);
    } else if (name === 'power') {
      [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'sine', 0.16), i * 70));
    } else if (name === 'hit') tone(160, 0.25, 'sawtooth', 0.22, 60);
    else if (name === 'shield') tone(440, 0.15, 'square', 0.12, 220);
    else if (name === 'wave') {
      [392, 523].forEach((f, i) => setTimeout(() => tone(f, 0.1, 'triangle', 0.14), i * 90));
    } else if (name === 'over') {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.16), i * 160));
    }
  };
  return api;
}
