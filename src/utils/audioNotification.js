/**
 * Audio Notification Utilities for StayOps PWA.
 * Uses Web Audio API for zero-latency, zero-dependency, 100% offline audio chimes.
 */

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Play a rich, satisfying hospitality concierge desk chime on Check-In.
 * Harmonic triad chime (D5 -> A5 -> D6) with bell decay and mobile haptics.
 */
export function playCheckInSound() {
  try {
    // 1. Mobile Haptic Feedback (if supported by PWA browser)
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([60, 40, 90]);
    }

    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Harmonic bell chime notes: D5 (587.33 Hz), A5 (880 Hz), D6 (1174.66 Hz)
    const chimeTones = [
      { freq: 587.33, startTime: now, duration: 0.65, gain: 0.22 },
      { freq: 880.00, startTime: now + 0.08, duration: 0.75, gain: 0.26 },
      { freq: 1174.66, startTime: now + 0.16, duration: 1.10, gain: 0.32 },
      // Shimmer overtone
      { freq: 2349.32, startTime: now + 0.18, duration: 0.50, gain: 0.08 }
    ];

    chimeTones.forEach(({ freq, startTime, duration, gain: peakGain }) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      // Attack & Exponential Bell Decay
      gainNode.gain.setValueAtTime(0.0001, startTime);
      gainNode.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    });
  } catch (err) {
    console.warn('Could not play check-in chime:', err);
  }
}

/**
 * Play a subtle confirmation chime for payments or checkout settlement.
 */
export function playSuccessChime() {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([40, 50]);
    }
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.12); // E5

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.2, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.55);
  } catch (err) {
    console.warn('Could not play success chime:', err);
  }
}
