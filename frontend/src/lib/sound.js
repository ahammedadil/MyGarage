// Crisp, loud two-tone notification chime inspired by Shopify's order alert,
// synthesized with Web Audio API and a DynamicsCompressor for clean volume.

let audioCtx = null;
let unlocked = false;
let lastPlayedAt = 0;

const CHIME_COOLDOWN_MS = 2000;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  return audioCtx;
}

export function unlockAudio() {
  const ctx = getAudioContext();
  if (!ctx || unlocked) return;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  unlocked = true;
}

export function playOrderChime() {
  try {
    const muted = localStorage.getItem("mygarage_sound_muted") === "true";
    if (muted) return;

    const nowMs = Date.now();
    if (nowMs - lastPlayedAt < CHIME_COOLDOWN_MS) return;
    lastPlayedAt = nowMs;

    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    // Compressor prevents clipping while keeping the chime loud and clear on phone/laptop speakers
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-12, now);
    compressor.knee.setValueAtTime(10, now);
    compressor.ratio.setValueAtTime(6, now);
    compressor.attack.setValueAtTime(0.003, now);
    compressor.release.setValueAtTime(0.15, now);
    compressor.connect(ctx.destination);

    // Note 1: bright E6 (1318.51 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(1318.51, now);
    gain1.gain.setValueAtTime(0.001, now);
    gain1.gain.exponentialRampToValueAtTime(0.65, now + 0.012);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc1.connect(gain1);
    gain1.connect(compressor);
    osc1.start(now);
    osc1.stop(now + 0.24);

    // Note 2: higher B6 (1975.53 Hz) -> crisp order-bell lift
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(1975.53, now + 0.09);
    gain2.gain.setValueAtTime(0.001, now + 0.09);
    gain2.gain.exponentialRampToValueAtTime(0.75, now + 0.11);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc2.connect(gain2);
    gain2.connect(compressor);
    osc2.start(now + 0.09);
    osc2.stop(now + 0.58);

    // Subtle sparkle harmonic E7 (2637.02 Hz)
    const osc3 = ctx.createOscillator();
    const gain3 = ctx.createGain();
    osc3.type = "sine";
    osc3.frequency.setValueAtTime(2637.02, now + 0.09);
    gain3.gain.setValueAtTime(0.001, now + 0.09);
    gain3.gain.exponentialRampToValueAtTime(0.25, now + 0.11);
    gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc3.connect(gain3);
    gain3.connect(compressor);
    osc3.start(now + 0.09);
    osc3.stop(now + 0.38);
  } catch {
    // Ignore audio errors when browser blocks autoplay before user interaction
  }
}
