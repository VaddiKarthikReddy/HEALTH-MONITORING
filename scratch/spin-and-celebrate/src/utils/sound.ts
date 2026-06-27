class SoundService {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    // Check if muted in localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('spin_celebrate_muted');
      this.muted = saved === 'true';
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (typeof window !== 'undefined') {
      localStorage.setItem('spin_celebrate_muted', String(muted));
    }
  }

  isMuted() {
    return this.muted;
  }

  private initCtx(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  playTick(pitch: number = 800) {
    if (this.muted) return;
    try {
      const ctx = this.initCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(pitch / 2, ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch (e) {
      console.warn("Sound play failed", e);
    }
  }

  playWin() {
    if (this.muted) return;
    try {
      const ctx = this.initCtx();
      const now = ctx.currentTime;

      // Play an exciting ascending arpeggio with retro synth sound
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C4, E4, G4, C5, E5, G5, C6
      
      notes.forEach((freq, idx) => {
        const time = now + idx * 0.08;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        // Lead synth brassy sound
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(freq, time);
        
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 1.006, time); // detune slightly for chorus

        // Envelope
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.1, time + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(time);
        osc1.stop(time + 0.5);
        osc2.start(time);
        osc2.stop(time + 0.5);
      });
      
      // Add a happy final minor/major chord (C Major 9)
      const endChord = [523.25, 659.25, 783.99, 987.77, 1174.66]; // C5, E5, G5, B5, D6
      const chordTime = now + notes.length * 0.08 + 0.04;
      
      endChord.forEach(freq => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, chordTime);
        
        gain.gain.setValueAtTime(0, chordTime);
        gain.gain.linearRampToValueAtTime(0.12, chordTime + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, chordTime + 1.8);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(chordTime);
        osc.stop(chordTime + 1.8);
      });

    } catch (e) {
      console.warn("Sound play failed", e);
    }
  }
}

export const soundService = new SoundService();
