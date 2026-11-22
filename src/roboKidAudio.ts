import { getBotSectionScript, ROBO_CLICK_MELODY, type RoboNote } from './botNarration.ts';

export interface RoboKidAudioController {
  isMuted: () => boolean;
  setMuted: (muted: boolean) => void;
  toggleMute: () => boolean;
  playSectionChirp: (stageId: string) => void;
  playClickChirp: () => void;
  getStats: () => { muted: boolean; unlocked: boolean; soundsTriggered: number; lastStage: string };
  dispose: () => void;
}

/**
 * Synthesizes playful, friendly "robo-kid" vocal chirps and pitch-bent bleeps
 * using the Web Audio API (zero external audio files, gentle volume, instant response).
 */
export function createRoboKidAudio(onSpeakPulse?: (active: boolean) => void): RoboKidAudioController {
  let ctx: AudioContext | null = null;
  let muted = false;
  let unlocked = false;
  let soundsTriggered = 0;
  let lastStage = '';
  let lastSoundAt = 0;
  let pulseTimer = 0;

  function ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        unlocked = true;
      }).catch(() => {});
    } else if (ctx.state === 'running') {
      unlocked = true;
    }
    return ctx;
  }

  function scheduleMelody(notes: RoboNote[], gainPeak = 0.085) {
    if (muted) return;
    const nowMs = performance.now();
    if (nowMs - lastSoundAt < 260) return;
    lastSoundAt = nowMs;
    soundsTriggered += 1;

    if (onSpeakPulse) {
      onSpeakPulse(true);
      window.clearTimeout(pulseTimer);
      pulseTimer = window.setTimeout(() => onSpeakPulse(false), 540);
    }

    const audio = ensureContext();
    if (!audio || audio.state !== 'running') return;

    const t0 = audio.currentTime + 0.01;

    // Gentle nasal formant bandpass gives a cute Pixar-style robo-kid voice character
    const formant = audio.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(1450, t0);
    formant.Q.setValueAtTime(1.6, t0);

    const master = audio.createGain();
    master.gain.setValueAtTime(0.95, t0);
    formant.connect(master);
    master.connect(audio.destination);

    for (const n of notes) {
      const start = t0 + n.delay;
      const end = start + n.dur;

      const osc = audio.createOscillator();
      const lfo = audio.createOscillator();
      const lfoGain = audio.createGain();
      const env = audio.createGain();

      osc.type = n.wave;
      osc.frequency.setValueAtTime(n.freq, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(120, n.slideTo), end);

      // Subtle playful warble (robo-kid giggle vibrato)
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(24, start);
      lfoGain.gain.setValueAtTime(18, start);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(gainPeak, start + Math.min(0.02, n.dur * 0.25));
      env.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(env);
      env.connect(formant);

      osc.start(start);
      lfo.start(start);
      osc.stop(end + 0.015);
      lfo.stop(end + 0.015);
    }
  }

  const unlockHandler = () => {
    const audio = ensureContext();
    if (audio && audio.state === 'running') {
      unlocked = true;
    }
  };

  window.addEventListener('pointerdown', unlockHandler, { passive: true });
  window.addEventListener('keydown', unlockHandler, { passive: true });
  window.addEventListener('touchstart', unlockHandler, { passive: true });

  return {
    isMuted: () => muted,
    setMuted: (next: boolean) => {
      muted = next;
    },
    toggleMute: () => {
      muted = !muted;
      if (!muted) {
        ensureContext();
        lastSoundAt = 0;
        scheduleMelody(
          [
            { freq: 620, slideTo: 980, dur: 0.08, delay: 0, wave: 'sine' },
            { freq: 940, slideTo: 1240, dur: 0.09, delay: 0.085, wave: 'triangle' },
          ],
          0.085,
        );
      }
      return muted;
    },
    playSectionChirp: (stageId: string) => {
      lastStage = stageId;
      const script = getBotSectionScript(stageId);
      scheduleMelody(script.melody, 0.08);
    },
    playClickChirp: () => {
      lastStage = 'click';
      scheduleMelody(ROBO_CLICK_MELODY, 0.095);
    },
    getStats: () => ({
      muted,
      unlocked,
      soundsTriggered,
      lastStage,
    }),
    dispose: () => {
      window.clearTimeout(pulseTimer);
      window.removeEventListener('pointerdown', unlockHandler);
      window.removeEventListener('keydown', unlockHandler);
      window.removeEventListener('touchstart', unlockHandler);
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}
