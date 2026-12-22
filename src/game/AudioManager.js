/**
 * Lightweight Web Audio API sound manager for OXYGEN ZERO [G0154].
 * Never autoplays before user interaction; call unlock() inside a click/keydown handler.
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterVolume = 0.75;
    this.sfxVolume = 0.85;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setSettings({ masterVolume = 75, sfxVolume = 85, muted = false } = {}) {
    this.masterVolume = Math.max(0, Math.min(1, masterVolume / 100));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVolume / 100));
    this.muted = Boolean(muted);
  }

  playTone(freq, duration, type = 'sine', gainMult = 0.2) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(this.masterVolume * this.sfxVolume * gainMult, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playPickup() {
    this.playTone(580, 0.09, 'triangle', 0.2);
    setTimeout(() => this.playTone(860, 0.14, 'sine', 0.18), 60);
  }

  playDoorOpen() {
    this.playTone(180, 0.28, 'sawtooth', 0.15);
    setTimeout(() => this.playTone(260, 0.2, 'triangle', 0.12), 100);
  }

  playFlashlight() {
    this.playTone(1200, 0.04, 'square', 0.08);
  }

  playFootstep() {
    this.playTone(95 + Math.random() * 25, 0.05, 'triangle', 0.06);
  }

  playLowOxygenAlarm() {
    this.playTone(880, 0.12, 'square', 0.12);
  }

  playDamage() {
    this.playTone(130, 0.22, 'sawtooth', 0.25);
  }

  playLevelComplete() {
    this.playTone(523.25, 0.16, 'triangle', 0.2);
    setTimeout(() => this.playTone(659.25, 0.16, 'triangle', 0.2), 120);
    setTimeout(() => this.playTone(783.99, 0.3, 'sine', 0.22), 240);
  }
}

export const audioManager = new AudioManager();
