/* ============================================================================
 * PROXIMA HORIZON - audio.js
 * Tiny WebAudio synth for UI feedback. No assets.
 * ==========================================================================*/
(function (root) {
  "use strict";
  let ctx = null;
  let enabled = true;

  function ac() {
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when) {
    if (!enabled) return;
    const c = ac();
    if (!c) return;
    const t0 = c.currentTime + (when || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.06, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  const AudioFX = {
    setEnabled(v) { enabled = v; },
    isEnabled() { return enabled; },
    click() { tone(880, 0.05, "square", 0.025); },
    hover() { tone(1200, 0.03, "sine", 0.012); },
    select() { tone(660, 0.06, "square", 0.03); tone(990, 0.08, "square", 0.03, 0.06); },
    rollTick() { tone(440 + Math.random() * 440, 0.03, "square", 0.02); },
    success() { tone(523, 0.12, "triangle", 0.05); tone(784, 0.18, "triangle", 0.05, 0.1); },
    crit() { tone(523, 0.1, "triangle", 0.06); tone(659, 0.1, "triangle", 0.06, 0.08); tone(1046, 0.25, "triangle", 0.06, 0.16); },
    fail() { tone(220, 0.2, "sawtooth", 0.045); tone(165, 0.3, "sawtooth", 0.04, 0.12); },
    alert() { tone(440, 0.12, "square", 0.04); tone(440, 0.12, "square", 0.04, 0.18); },
    levelup() { tone(392, 0.1, "triangle", 0.05); tone(523, 0.1, "triangle", 0.05, 0.09); tone(659, 0.2, "triangle", 0.05, 0.18); },
    beam() { tone(300, 0.4, "sine", 0.04); tone(600, 0.4, "sine", 0.03, 0.1); tone(900, 0.5, "sine", 0.025, 0.2); },
    debrief() { tone(392, 0.15, "triangle", 0.05); tone(494, 0.15, "triangle", 0.05, 0.12); tone(587, 0.3, "triangle", 0.05, 0.24); },
  };

  root.AudioFX = AudioFX;
})(typeof self !== "undefined" ? self : globalThis);
