// ===== Web Audio API Sound Effects Hook =====
//
// Generates all UI sounds programmatically using the Web Audio API.
// No external audio files needed. Lazy-initializes AudioContext on
// first user interaction (required by iOS Safari).
//
// Sounds are kept very short (<200ms) to avoid playback lag.

import { useCallback, useRef, useState } from 'react';

type SoundName = 'click' | 'quantum' | 'success' | 'toggle' | 'nav' | 'transition' | 'warning' | 'complete';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!sharedCtx) {
    sharedCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  // Resume if suspended (iOS Safari requirement)
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume();
  }
  return sharedCtx;
}

// ===== Sound Generators =====

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume: number = 0.08,
  delay: number = 0,
  freqEnd?: number
) {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
  if (freqEnd) {
    osc.frequency.linearRampToValueAtTime(freqEnd, ctx.currentTime + delay + duration);
  }

  gain.gain.setValueAtTime(0, ctx.currentTime + delay);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + delay + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration);
}

function playNoise(
  duration: number,
  volume: number = 0.05,
  lowFreq: number = 500,
  highFreq: number = 2000
) {
  const ctx = getAudioContext();
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(lowFreq, ctx.currentTime);
  bandpass.frequency.linearRampToValueAtTime(highFreq, ctx.currentTime + duration);
  bandpass.Q.value = 1.5;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  source.connect(bandpass);
  bandpass.connect(gain);
  gain.connect(ctx.destination);
  source.start(ctx.currentTime);
  source.stop(ctx.currentTime + duration);
}

// Individual sound functions

function playClickSound() {
  playTone(800, 0.03, 'sine', 0.06);
}

function playQuantumSound() {
  // Ethereal sparkle: two detuned sine waves with tremolo
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  [1200, 1800].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Tremolo LFO
    lfo.frequency.setValueAtTime(8 + i * 4, now);
    lfoGain.gain.setValueAtTime(30, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.2);
    lfo.stop(now + 0.2);
  });
}

function playSuccessSound() {
  // Pleasant ascending arpeggio: C5 → E5 → G5
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, i) => {
    playTone(freq, 0.15, 'sine', 0.07, i * 0.06);
  });
}

function playToggleSound() {
  // Two quick ticks: low then high
  playTone(400, 0.015, 'square', 0.03, 0);
  playTone(600, 0.015, 'square', 0.03, 0.02);
}

function playNavSound() {
  playTone(1000, 0.015, 'sine', 0.03);
}

function playTransitionSound() {
  playNoise(0.2, 0.04, 500, 2000);
}

function playWarningSound() {
  // Gentle beat frequency: two close tones create a 10Hz beat
  playTone(800, 0.12, 'sine', 0.05, 0);
  playTone(810, 0.12, 'sine', 0.05, 0);
}

function playCompleteSound() {
  // Ascending fanfare: C5 → E5 → G5 → C6
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone(freq, 0.2, 'sine', 0.07, i * 0.07);
  });
}

// Map sound names to functions
const SOUND_MAP: Record<SoundName, () => void> = {
  click: playClickSound,
  quantum: playQuantumSound,
  success: playSuccessSound,
  toggle: playToggleSound,
  nav: playNavSound,
  transition: playTransitionSound,
  warning: playWarningSound,
  complete: playCompleteSound,
};

// ===== React Hook =====

export interface UseSoundReturn {
  playClick: () => void;
  playQuantum: () => void;
  playSuccess: () => void;
  playToggle: () => void;
  playNav: () => void;
  playTransition: () => void;
  playWarning: () => void;
  playComplete: () => void;
  setMuted: (m: boolean) => void;
  isMuted: boolean;
}

export function useSound(): UseSoundReturn {
  const [isMuted, setMuted] = useState(false);

  const makePlayer = useCallback(
    (name: SoundName) => {
      return () => {
        if (isMuted) return;
        try {
          SOUND_MAP[name]();
        } catch {
          // Silently ignore audio errors (e.g., in environments without Web Audio)
        }
      };
    },
    [isMuted]
  );

  return {
    playClick: makePlayer('click'),
    playQuantum: makePlayer('quantum'),
    playSuccess: makePlayer('success'),
    playToggle: makePlayer('toggle'),
    playNav: makePlayer('nav'),
    playTransition: makePlayer('transition'),
    playWarning: makePlayer('warning'),
    playComplete: makePlayer('complete'),
    setMuted,
    isMuted,
  };
}

// Also export a standalone version for non-React contexts
export function playSound(name: SoundName) {
  try {
    SOUND_MAP[name]();
  } catch {
    // Silently ignore
  }
}
