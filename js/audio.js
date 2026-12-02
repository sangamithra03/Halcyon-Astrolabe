/* Halcyon Astrolabe - Procedural Web Audio Synthesizer */
(function () {
  class HalcyonAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.musicNodes = [];
      this.musicEnabled = true;
      this.sfxEnabled = true;
      this.volume = 0.7;
      this.ambientRunning = false;
      this.lastStepAt = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return true;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();

        this.masterGain.gain.value = this.volume;
        this.musicGain.gain.value = this.musicEnabled ? 0.35 : 0;
        this.sfxGain.gain.value = this.sfxEnabled ? 0.75 : 0;

        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        return true;
      } catch (_err) {
        return false;
      }
    }

    applySettings({ musicEnabled, sfxEnabled, volume }) {
      this.musicEnabled = musicEnabled;
      this.sfxEnabled = sfxEnabled;
      this.volume = volume;
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.volume, now, 0.05);
      this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.35 : 0, now, 0.08);
      this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.75 : 0, now, 0.05);
    }

    startAmbient() {
      if (!this.init() || this.ambientRunning) return;
      this.ambientRunning = true;
      const ctx = this.ctx;

      // Filtered ocean surf noise
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.8;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 340;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.14;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 160;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const oceanGain = ctx.createGain();
      oceanGain.gain.value = 0.32;

      noise.connect(filter);
      filter.connect(oceanGain);
      oceanGain.connect(this.musicGain);

      noise.start();
      lfo.start();
      this.musicNodes.push(noise, lfo);

      // Warm celestial pad (D minor 9th drone)
      const freqs = [146.83, 220.0, 261.63, 329.63];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.value = 0.045;
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start();
        this.musicNodes.push(osc);
      });
    }

    playTone(freq, duration, type = "sine", gainVal = 0.2, slideTo = null) {
      if (!this.sfxEnabled || !this.init()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playWaterStep() {
      const now = performance.now();
      if (now - this.lastStepAt < 260) return;
      this.lastStepAt = now;
      this.playTone(190 + Math.random() * 45, 0.08, "sine", 0.05, 130);
    }

    playDash() {
      this.playTone(460, 0.22, "triangle", 0.22, 140);
      this.playTone(720, 0.16, "sine", 0.14, 280);
    }

    playRingRotate() {
      this.playTone(320, 0.06, "triangle", 0.14, 240);
    }

    playRingAlign() {
      this.playTone(587.33, 0.18, "sine", 0.22);
      setTimeout(() => this.playTone(880, 0.26, "sine", 0.22), 70);
    }

    playStarSelect(stepIndex = 0) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      const f = scale[stepIndex % scale.length];
      this.playTone(f, 0.25, "sine", 0.22);
    }

    playStarError() {
      this.playTone(185, 0.22, "sawtooth", 0.15, 120);
    }

    playConstellationComplete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 0.38, "sine", 0.2), idx * 75);
      });
    }

    playBatteryWarn() {
      this.playTone(620, 0.1, "square", 0.08, 480);
    }

    playRecharge() {
      this.playTone(330, 0.22, "sine", 0.15, 660);
    }

    playCollision() {
      this.playTone(130, 0.28, "sawtooth", 0.24, 52);
    }

    playVictory() {
      [440, 554.37, 659.25, 880, 1108.73].forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 0.45, "triangle", 0.22), idx * 95);
      });
    }

    playGameOver() {
      [329.63, 293.66, 246.94, 196.0].forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 0.42, "sawtooth", 0.15), idx * 120);
      });
    }
  }

  window.HalcyonAudio = new HalcyonAudio();
})();
