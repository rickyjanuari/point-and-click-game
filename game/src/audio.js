// Tiny sounds, synthesised with WebAudio — no audio files, no
// network. A soft click, a pickup chime, the clock's first tick and
// a small win arpeggio. Everything is guarded: if audio is off or
// unavailable the game simply plays silent.

export function createAudio() {
  let context = null;
  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }
  function tone(freq, at, dur, type, gain) {
    const ctx = ensure();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(0.0001, ctx.currentTime + at);
      amp.gain.exponentialRampToValueAtTime(gain || 0.08, ctx.currentTime + at + 0.02);
      amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(ctx.currentTime + at);
      osc.stop(ctx.currentTime + at + dur + 0.05);
    } catch {
      // Sound is garnish; a failure here must never stop the game.
    }
  }
  return {
    click() { tone(660, 0, 0.08, 'triangle', 0.05); },
    pickup() { tone(523, 0, 0.12, 'sine', 0.08); tone(784, 0.09, 0.16, 'sine', 0.08); },
    oiled() { tone(392, 0, 0.2, 'sine', 0.07); tone(330, 0.12, 0.24, 'sine', 0.07); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'sine', 0.09)); },
    unlock() { if (context && context.state === 'suspended') context.resume().catch(() => {}); },
  };
}
