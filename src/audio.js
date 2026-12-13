(function (global) {
  'use strict';

  const CP = (global.CP = global.CP || {});

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lastTickTime = 0;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    _playTone(freq, duration, type = 'sine', gainVal = 0.08, endFreq = null) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    tick() {
      const now = performance.now();
      if (now - this.lastTickTime < 45) return;
      this.lastTickTime = now;
      this._playTone(520, 0.035, 'triangle', 0.035, 340);
    }

    lockChime() {
      this._playTone(523.25, 0.18, 'sine', 0.09);
      setTimeout(() => this._playTone(659.25, 0.22, 'sine', 0.08), 55);
      setTimeout(() => this._playTone(783.99, 0.28, 'triangle', 0.07), 110);
    }

    gustWarn() {
      this._playTone(280, 0.2, 'sawtooth', 0.03, 360);
    }

    gustBlow() {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.45;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.4;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(880, now + 0.25);
      filter.Q.value = 2.5;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
    }

    surgeArc() {
      this._playTone(190, 0.16, 'sawtooth', 0.07, 75);
      setTimeout(() => this._playTone(940, 0.09, 'square', 0.04, 240), 25);
    }

    dockSuccess() {
      [440, 554.37, 659.25, 880].forEach((f, idx) => {
        setTimeout(() => this._playTone(f, 0.25, 'sine', 0.08), idx * 65);
      });
    }

    fail() {
      this._playTone(260, 0.24, 'sawtooth', 0.09, 95);
      setTimeout(() => this._playTone(170, 0.35, 'triangle', 0.08, 65), 140);
    }
  }

  CP.audio = new SoundEngine();
})(window);
