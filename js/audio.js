class SoundEffects {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, duration, type = 'square', gainVal = 0.08, delay = 0) {
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playInteract() {
    this.playTone(520, 0.07, 'square', 0.06);
  }

  playSuccess() {
    this.playTone(523.25, 0.12, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.09, 0.08);
    this.playTone(783.99, 0.22, 'triangle', 0.1, 0.16);
  }

  playFail() {
    this.playTone(190, 0.14, 'sawtooth', 0.07, 0);
    this.playTone(145, 0.2, 'sawtooth', 0.07, 0.1);
  }

  startMusic() {
    if (this.musicInterval) return;
    const notes = [220, 261.63, 329.63, 293.66];
    let idx = 0;
    this.musicInterval = setInterval(() => {
      this.playTone(notes[idx % notes.length], 1.1, 'sine', 0.022);
      idx += 1;
    }, 1200);
  }
}

export const sfx = new SoundEffects();
