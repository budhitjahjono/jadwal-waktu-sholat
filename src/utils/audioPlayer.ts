import { AdhanSoundType } from '../types';

let currentAudio: HTMLAudioElement | null = null;
let audioContext: AudioContext | null = null;
let activeOscillators: OscillatorNode[] = [];

// High-quality public adhan MP3 resources
const AUDIO_SOURCES: Record<AdhanSoundType, string> = {
  makkah: 'https://cdn.islamicfinder.org/adhan/makkah.mp3',
  madinah: 'https://cdn.islamicfinder.org/adhan/madina.mp3',
  merdu: 'https://cdn.islamicfinder.org/adhan/alafasy.mp3',
  soft_takbir: 'https://cdn.islamicfinder.org/adhan/takbeer.mp3',
  synth_chime: '',
  beep: '',
};

/**
 * Web Audio API synthesized melodic Islamic chime / Takbir notes
 * Serves as 100% reliable offline audio player.
 */
function playWebAudioSynth(type: 'takbir' | 'beep', volume: number = 0.8) {
  stopAudio();

  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;

    audioContext = new AudioCtx();
    const now = audioContext.currentTime;

    const mainGain = audioContext.createGain();
    mainGain.gain.setValueAtTime(volume, now);
    mainGain.connect(audioContext.destination);

    if (type === 'beep') {
      // Gentle double beep
      const freqs = [587.33, 880, 587.33, 880]; // D5, A5
      freqs.forEach((freq, idx) => {
        const osc = audioContext!.createOscillator();
        const noteGain = audioContext!.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.35);

        noteGain.gain.setValueAtTime(0, now + idx * 0.35);
        noteGain.gain.linearRampToValueAtTime(0.5 * volume, now + idx * 0.35 + 0.05);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.35 + 0.3);

        osc.connect(noteGain);
        noteGain.connect(mainGain);

        osc.start(now + idx * 0.35);
        osc.stop(now + idx * 0.35 + 0.32);
        activeOscillators.push(osc);
      });
      return;
    }

    // Melodic Islamic Takbir Harmonic Chime (D Minor Pentatonic / Maqam Bayati feel)
    // Notes: D4 (293.66), F4 (349.23), G4 (392.00), A4 (440.00), C5 (523.25), D5 (587.33)
    const melody = [
      { f: 293.66, dur: 0.8, delay: 0 },    // Allahu
      { f: 392.00, dur: 0.8, delay: 0.8 },  // Akbar
      { f: 440.00, dur: 1.2, delay: 1.6 },  // Allahu
      { f: 349.23, dur: 0.8, delay: 2.8 },  // Akbar
      { f: 293.66, dur: 1.5, delay: 3.6 },  // Laa ilaha illallah
      { f: 392.00, dur: 0.8, delay: 5.2 },
      { f: 440.00, dur: 0.8, delay: 6.0 },
      { f: 523.25, dur: 1.2, delay: 6.8 },
      { f: 440.00, dur: 1.5, delay: 8.0 },
    ];

    melody.forEach((note) => {
      const osc = audioContext!.createOscillator();
      const noteGain = audioContext!.createGain();

      osc.type = 'triangle'; // Warm oriental synth tone
      osc.frequency.setValueAtTime(note.f, now + note.delay);

      noteGain.gain.setValueAtTime(0, now + note.delay);
      noteGain.gain.linearRampToValueAtTime(0.6 * volume, now + note.delay + 0.1);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + note.delay + note.dur);

      osc.connect(noteGain);
      noteGain.connect(mainGain);

      osc.start(now + note.delay);
      osc.stop(now + note.delay + note.dur);
      activeOscillators.push(osc);
    });
  } catch (err) {
    console.error('Web Audio Synth Error:', err);
  }
}

/**
 * Play Adhan audio by selected sound type
 */
export function playAdhanSound(
  soundType: AdhanSoundType,
  volume: number = 0.8,
  onEnd?: () => void
) {
  stopAudio();

  if (soundType === 'synth_chime' || soundType === 'beep') {
    playWebAudioSynth(soundType === 'beep' ? 'beep' : 'takbir', volume);
    if (onEnd) setTimeout(onEnd, soundType === 'beep' ? 2000 : 9800);
    return;
  }

  const src = AUDIO_SOURCES[soundType];
  if (!src) {
    playWebAudioSynth('takbir', volume);
    if (onEnd) setTimeout(onEnd, 9800);
    return;
  }

  try {
    currentAudio = new Audio(src);
    currentAudio.volume = Math.max(0, Math.min(1, volume));

    currentAudio.onended = () => {
      currentAudio = null;
      if (onEnd) onEnd();
    };

    currentAudio.onerror = () => {
      console.warn(`Gagal memuat MP3 Adhan (${soundType}), beralih ke Synth Takbir.`);
      playWebAudioSynth('takbir', volume);
      if (onEnd) setTimeout(onEnd, 9800);
    };

    const promise = currentAudio.play();
    if (promise !== undefined) {
      promise.catch((err) => {
        console.warn('Autoplay Audio error:', err);
        // Fallback to Web Audio synth
        playWebAudioSynth('takbir', volume);
        if (onEnd) setTimeout(onEnd, 9800);
      });
    }
  } catch (err) {
    console.error('Audio playback exception:', err);
    playWebAudioSynth('takbir', volume);
    if (onEnd) setTimeout(onEnd, 9800);
  }
}

/**
 * Stop any playing audio or synth
 */
export function stopAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }

  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
    } catch (e) {}
  });
  activeOscillators = [];

  if (audioContext && audioContext.state !== 'closed') {
    try {
      audioContext.close();
    } catch (e) {}
    audioContext = null;
  }
}

/**
 * Checks if audio is currently playing
 */
export function isAudioPlaying(): boolean {
  return (
    (currentAudio !== null && !currentAudio.paused) ||
    (audioContext !== null && audioContext.state === 'running')
  );
}
