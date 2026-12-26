// Synthesized hospitality alert chimes using the Web Audio API (no external mp3 files needed)

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = "sine"
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startOffset + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.04);
}

export function playAlertSound(kind: "new-order" | "waiter-call" | "kitchen-ready" | "payment") {
  try {
    const ctx = getCtx();
    if (!ctx) return;

    if (kind === "new-order") {
      // Warm double hospitality bell
      playTone(ctx, 783.99, 0, 0.25, 0.14, "triangle");
      playTone(ctx, 1046.5, 0.14, 0.35, 0.12, "triangle");
    } else if (kind === "waiter-call") {
      // Crisp urgent two-beat ping
      playTone(ctx, 880, 0, 0.16, 0.14, "sine");
      playTone(ctx, 880, 0.2, 0.16, 0.14, "sine");
      playTone(ctx, 1174.66, 0.4, 0.28, 0.15, "sine");
    } else if (kind === "kitchen-ready") {
      // Classic brass pass ding
      playTone(ctx, 1318.5, 0, 0.5, 0.12, "sine");
      playTone(ctx, 2637, 0, 0.22, 0.05, "triangle");
    } else if (kind === "payment") {
      // Uplifting ascending confirmation chord
      playTone(ctx, 523.25, 0, 0.22, 0.11, "sine");
      playTone(ctx, 659.25, 0.09, 0.24, 0.11, "sine");
      playTone(ctx, 783.99, 0.18, 0.34, 0.12, "sine");
    }
  } catch {
    // Gracefully ignore autoplay restrictions
  }
}
