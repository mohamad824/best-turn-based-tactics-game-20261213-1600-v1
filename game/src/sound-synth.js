// sound-synth.js — tiny WebAudio synth: blips, thuds, whooshes, chimes. No audio files.
export class SoundSynth {
  constructor() { this.ctx = null; this.muted = false; }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }
  tone(freq, dur, type, gain, slideTo) {
    if (this.muted || !this.ensure()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain || 0.12, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur);
  }
  select() { this.tone(660, 0.08, "sine", 0.08, 880); }
  step() { this.tone(180, 0.05, "triangle", 0.05, 140); }
  hit() { this.tone(120, 0.16, "square", 0.14, 60); }
  crit() { this.tone(90, 0.3, "sawtooth", 0.18, 45); this.tone(1200, 0.12, "sine", 0.1, 1800); }
  miss() { this.tone(900, 0.18, "sine", 0.07, 300); }
  heal() { this.tone(520, 0.25, "sine", 0.1, 780); }
  eruption() { this.tone(70, 0.45, "sawtooth", 0.2, 38); }
  victory() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.35, "triangle", 0.14), i * 140)); }
  defeat() { [392, 330, 262].forEach((f, i) => setTimeout(() => this.tone(f, 0.4, "triangle", 0.12), i * 200)); }
}
