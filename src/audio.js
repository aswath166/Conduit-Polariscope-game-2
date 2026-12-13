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
