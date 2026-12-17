const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext;

function clamp(value, min = 0, max = 1) {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : min));
}

export function createAudioSynth() {
  let context = null;
  let master = null;
  let oceanGain = null;
  let windGain = null;
  let muted = false;
  let unlocked = false;
  let oceanSource = null;
  let windSource = null;

  function makeNoiseBuffer(ctx, seconds = 2) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  function ensureGraph() {
    if (context || !AudioContextClass) return Boolean(context);
    context = new AudioContextClass();
    master = context.createGain();
    master.gain.value = muted ? 0 : 0.55;
    master.connect(context.destination);

    const oceanFilter = context.createBiquadFilter();
    oceanFilter.type = "lowpass";
    oceanFilter.frequency.value = 520;
    oceanGain = context.createGain();
    oceanGain.gain.value = 0;
    oceanSource = context.createBufferSource();
    oceanSource.buffer = makeNoiseBuffer(context, 3);
    oceanSource.loop = true;
    oceanSource.connect(oceanFilter);
    oceanFilter.connect(oceanGain);
    oceanGain.connect(master);
    oceanSource.start();

    const windFilter = context.createBiquadFilter();
    windFilter.type = "lowpass";
    windFilter.frequency.value = 850;
    windGain = context.createGain();
    windGain.gain.value = 0.018;
    windSource = context.createBufferSource();
    windSource.buffer = makeNoiseBuffer(context, 4);
    windSource.loop = true;
    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    windSource.start();
    return true;
  }

  async function unlock() {
    if (!ensureGraph()) return false;
    try {
      await context.resume();
      unlocked = context.state === "running";
      return unlocked;
    } catch {
      return false;
    }
  }

  function setMuted(value) {
    muted = Boolean(value);
    if (master && context) master.gain.setTargetAtTime(muted ? 0 : 0.55, context.currentTime, 0.04);
    return muted;
  }

  function updateAmbient({ water = 0 } = {}) {
    if (!context || !unlocked || !oceanGain || !windGain) return;
    const now = context.currentTime;
    oceanGain.gain.setTargetAtTime(clamp(water) * 0.075, now, 0.8);
    windGain.gain.setTargetAtTime(0.014 + clamp(1 - water) * 0.008, now, 1.2);
  }

  function tone(frequency, duration, type = "sine", volume = 0.08, endFrequency = null) {
    if (!context || !unlocked || muted) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(Math.max(30, frequency), now);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.025);
  }

  function noiseBurst(duration = 0.12, volume = 0.06, cutoff = 1400) {
    if (!context || !unlocked || muted) return;
    const now = context.currentTime;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = makeNoiseBuffer(context, Math.max(0.08, duration));
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(now);
    source.stop(now + duration + 0.02);
  }

  function play(name) {
    if (!context || !unlocked || muted) return;
    if (name === "wood") { tone(170, 0.11, "triangle", 0.11, 72); noiseBurst(0.09, 0.035, 1800); }
    else if (name === "stone") { tone(420, 0.08, "square", 0.045, 160); noiseBurst(0.07, 0.05, 2600); }
    else if (name === "brush") noiseBurst(0.16, 0.018, 900);
    else if (name === "build") { tone(260, 0.12, "triangle", 0.07, 520); tone(520, 0.1, "sine", 0.035, 660); }
    else if (name === "demolish") { tone(210, 0.16, "sawtooth", 0.055, 75); noiseBurst(0.14, 0.045, 1200); }
    else if (name === "fire") { noiseBurst(0.035, 0.012, 3600); tone(95 + Math.random() * 70, 0.045, "triangle", 0.012); }
    else if (name === "wave") noiseBurst(0.7, 0.025, 700);
  }

  function destroy() {
    try { oceanSource?.stop(); windSource?.stop(); } catch {}
    if (context && context.state !== "closed") context.close();
    context = null;
    unlocked = false;
  }

  return { unlock, setMuted, updateAmbient, play, destroy, get muted() { return muted; }, get unlocked() { return unlocked; } };
}
