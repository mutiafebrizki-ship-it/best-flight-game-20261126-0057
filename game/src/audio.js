// Synthesised sound: every effect is built with WebAudio oscillators and
// filtered noise, so the game ships no audio files and needs no network.

export function createAudio() {
  let context = null;
  let master = null;
  let engineOsc = null;
  let engineGain = null;
  let muted = false;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(context.destination);

      engineOsc = context.createOscillator();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 70;
      const engineFilter = context.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 320;
      engineGain = context.createGain();
      engineGain.gain.value = 0;
      engineOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(master);
      engineOsc.start();
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, startAt, duration, type, volume) {
    if (!context) return;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);
    gain.gain.setValueAtTime(0, startAt);
    gain.gain.linearRampToValueAtTime(volume, startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.05);
  }

  function noiseBurst(startAt, duration, volume) {
    if (!context) return;
    const length = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const gain = context.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(startAt);
  }

  return {
    get muted() {
      return muted;
    },
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    setEngine(speedRatio, boosting) {
      if (!context || !engineGain) return;
      const target = boosting ? 0.085 : 0.035 + speedRatio * 0.045;
      engineGain.gain.setTargetAtTime(target, context.currentTime, 0.08);
      engineOsc.frequency.setTargetAtTime(64 + speedRatio * 90 + (boosting ? 42 : 0), context.currentTime, 0.08);
    },
    stopEngine() {
      if (engineGain) engineGain.gain.setTargetAtTime(0, context.currentTime, 0.1);
    },
    ring() {
      if (!ensure()) return;
      const t = context.currentTime;
      tone(880, t, 0.16, 'sine', 0.22);
      tone(1318.5, t + 0.07, 0.22, 'sine', 0.18);
    },
    delivery() {
      if (!ensure()) return;
      const t = context.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        tone(freq, t + i * 0.09, 0.2, 'triangle', 0.2);
      });
    },
    pickup() {
      if (!ensure()) return;
      const t = context.currentTime;
      tone(1046.5, t, 0.1, 'sine', 0.16);
    },
    crash() {
      if (!ensure()) return;
      const t = context.currentTime;
      noiseBurst(t, 0.5, 0.5);
      tone(90, t, 0.4, 'sawtooth', 0.25);
    },
    warning() {
      if (!ensure()) return;
      const t = context.currentTime;
      tone(220, t, 0.12, 'square', 0.1);
      tone(220, t + 0.16, 0.12, 'square', 0.1);
    },
  };
}
