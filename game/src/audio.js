export function createSound() {
  let context = null;
  const ensure = () => {
    if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') context.resume();
    return context;
  };
  const tone = (frequency, seconds, type = 'sine', gainValue = 0.05, slide = 0) => {
    try {
      const audio = ensure();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
      if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency + slide), audio.currentTime + seconds);
      gain.gain.setValueAtTime(gainValue, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start();
      oscillator.stop(audio.currentTime + seconds);
    } catch { /* Sound is decoration; the match continues silently. */ }
  };
  return {
    unlock() { try { ensure(); } catch { /* no-op */ } },
    kick(power = 0.5) { tone(92 + power * 55, 0.11, 'triangle', 0.07, -45); },
    pass() { tone(210, 0.07, 'triangle', 0.035, -70); },
    gate() { tone(660, 0.16, 'sine', 0.045, 330); setTimeout(() => tone(990, 0.14, 'sine', 0.035), 70); },
    whistle() { tone(2180, 0.24, 'square', 0.025); },
    goal() {
      [523, 659, 784, 1047].forEach((note, index) => setTimeout(() => tone(note, 0.34, 'triangle', 0.055), index * 105));
      tone(180, 0.75, 'sawtooth', 0.018, 260);
    },
  };
}
