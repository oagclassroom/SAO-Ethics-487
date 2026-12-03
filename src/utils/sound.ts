export type BgmTrack = 'cozy' | 'arcade';

class NintendoSoundEngine {
  private ctx: AudioContext | null = null;
  private bgmMasterGain: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private sfxEnabled = true;
  private bgmEnabled = false;
  private bgmVolume = 0.65;
  private bgmTrack: BgmTrack = 'cozy';
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  private readonly TRACKS: Record<BgmTrack, { tempo: number; melody: number[]; bass: number[] }> = {
    cozy: {
      tempo: 280,
      melody: [
        523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
        523.25, 587.33, 659.25, 783.99, 659.25, 0, 587.33, 0,
        523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 783.99,
        659.25, 587.33, 523.25, 587.33, 523.25, 0, 0, 0,
      ],
      bass: [
        261.63, 0, 196.0, 0, 220.0, 0, 196.0, 0,
        174.61, 0, 261.63, 0, 196.0, 0, 196.0, 0,
        261.63, 0, 196.0, 0, 220.0, 0, 196.0, 0,
        174.61, 0, 196.0, 0, 261.63, 0, 261.63, 0,
      ],
    },
    arcade: {
      tempo: 205,
      melody: [
        659.25, 0, 783.99, 880.0, 1046.5, 0, 880.0, 783.99,
        659.25, 587.33, 523.25, 587.33, 659.25, 0, 783.99, 0,
        880.0, 0, 987.77, 1046.5, 1174.66, 0, 1046.5, 880.0,
        783.99, 659.25, 587.33, 659.25, 523.25, 0, 0, 0,
      ],
      bass: [
        261.63, 261.63, 329.63, 0, 220.0, 220.0, 261.63, 0,
        174.61, 174.61, 220.0, 0, 196.0, 196.0, 246.94, 0,
        220.0, 220.0, 261.63, 0, 293.66, 293.66, 220.0, 0,
        196.0, 196.0, 246.94, 0, 261.63, 0, 261.63, 0,
      ],
    },
  };

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.bgmFilter = this.ctx.createBiquadFilter();
        this.bgmFilter.type = 'lowpass';
        this.bgmFilter.frequency.setValueAtTime(2400, this.ctx.currentTime);

        this.bgmMasterGain = this.ctx.createGain();
        this.bgmMasterGain.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);

        this.bgmFilter.connect(this.bgmMasterGain);
        this.bgmMasterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.09,
    delay = 0
  ) {
    try {
      const audio = this.ensureCtx();
      if (!audio) return;
      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  private playBGMNote(freq: number, duration: number, type: OscillatorType, peakVol: number) {
    try {
      const audio = this.ensureCtx();
      if (!audio || !this.bgmFilter) return;
      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakVol, now + 0.018);
      gain.gain.setValueAtTime(peakVol * 0.75, now + duration * 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.bgmFilter);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch {
      // Ignore
    }
  }

  private tickBGM() {
    if (!this.bgmEnabled) return;
    const track = this.TRACKS[this.bgmTrack];
    const idx = this.bgmStep % track.melody.length;
    const lead = track.melody[idx];
    const bass = track.bass[idx];
    if (lead > 0) {
      this.playBGMNote(lead, 0.22, 'triangle', 0.22);
      this.playBGMNote(lead, 0.14, 'square', 0.045);
    }
    if (bass > 0) {
      this.playBGMNote(bass, 0.3, 'triangle', 0.14);
    }
    this.bgmStep++;
  }

  public isSFXOn() {
    return this.sfxEnabled;
  }

  public isBGMOn() {
    return this.bgmEnabled;
  }

  public getBGMVolume() {
    return this.bgmVolume;
  }

  public getBGMTrack() {
    return this.bgmTrack;
  }

  public setSFX(val: boolean) {
    this.sfxEnabled = val;
  }

  public setBGMVolume(vol01: number) {
    this.bgmVolume = Math.max(0, Math.min(1, vol01));
    if (this.ctx && this.bgmMasterGain) {
      this.bgmMasterGain.gain.setTargetAtTime(this.bgmVolume, this.ctx.currentTime, 0.02);
    }
  }

  public setBGMTrack(track: BgmTrack) {
    this.bgmTrack = track;
    this.bgmStep = 0;
    if (this.bgmEnabled) {
      this.startBGM();
    }
  }

  public startBGM() {
    this.stopBGM();
    this.bgmEnabled = true;
    const audio = this.ensureCtx();
    if (audio && this.bgmMasterGain) {
      this.bgmMasterGain.gain.setTargetAtTime(this.bgmVolume, audio.currentTime, 0.02);
    }
    this.tickBGM();
    const tempo = this.TRACKS[this.bgmTrack].tempo;
    this.bgmTimer = window.setInterval(() => this.tickBGM(), tempo);
  }

  public stopBGM() {
    this.bgmEnabled = false;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public click() {
    if (!this.sfxEnabled) return;
    this.playTone(720, 0.06, 'triangle', 0.06);
  }

  public openCard() {
    if (!this.sfxEnabled) return;
    this.playTone(523.25, 0.07, 'triangle', 0.08, 0);
    this.playTone(783.99, 0.1, 'triangle', 0.08, 0.055);
  }

  // Classic Nintendo coin chime (B5 -> E6)
  public coin() {
    if (!this.sfxEnabled) return;
    this.playTone(987.77, 0.08, 'square', 0.055, 0);
    this.playTone(1318.51, 0.22, 'square', 0.055, 0.075);
  }

  public correct(combo = 1) {
    if (!this.sfxEnabled) return;
    const semitoneBoost = Math.pow(1.05946, Math.min(combo - 1, 8));
    this.playTone(523.25 * semitoneBoost, 0.08, 'square', 0.055, 0);
    this.playTone(659.25 * semitoneBoost, 0.08, 'square', 0.055, 0.07);
    this.playTone(783.99 * semitoneBoost, 0.15, 'square', 0.055, 0.14);
  }

  public wrong() {
    if (!this.sfxEnabled) return;
    this.playTone(250, 0.11, 'sawtooth', 0.055, 0);
    this.playTone(185, 0.22, 'sawtooth', 0.055, 0.1);
  }

  public gachaCrank() {
    if (!this.sfxEnabled) return;
    [330, 392, 440, 493.88, 523.25, 659.25].forEach((f, i) => {
      this.playTone(f, 0.07, 'triangle', 0.08, i * 0.07);
    });
  }

  public gachaReveal(legendary = false) {
    if (!this.sfxEnabled) return;
    const notes = legendary
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
      : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.playTone(f, 0.16, 'square', 0.055, i * 0.075);
    });
  }

  public levelUp() {
    if (!this.sfxEnabled) return;
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, i === 5 ? 0.3 : 0.11, 'square', 0.06, i * 0.085);
    });
  }
}

export const soundFX = new NintendoSoundEngine();
