/**
 * Game Feel ("Juice") Engine — based on awesome-gamedev-agent-skills/disciplines/game-feel
 * Provides tiered audio-visual feedback (Web Audio cozy chimes + particle bursts + confetti)
 * without altering simulation logic, plus an accessibility mute toggle.
 */
import confetti from 'canvas-confetti';

export type FeedbackTier = 'small' | 'medium' | 'large';

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

class GameFeelEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  isMuted() {
    return this.muted;
  }

  setMuted(val: boolean) {
    this.muted = val;
  }

  private getAudio(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => null);
    }
    return this.ctx;
  }

  playTone(freq: number, duration = 0.08, type: OscillatorType = 'sine', gainVal = 0.06) {
    const ac = this.getAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playTier(tier: FeedbackTier) {
    if (tier === 'small') {
      this.playTone(580, 0.05, 'triangle', 0.04);
    } else if (tier === 'medium') {
      this.playTone(523.25, 0.08, 'sine', 0.05);
      setTimeout(() => this.playTone(659.25, 0.11, 'sine', 0.05), 55);
    } else {
      this.playTone(523.25, 0.09, 'triangle', 0.055);
      setTimeout(() => this.playTone(659.25, 0.09, 'triangle', 0.055), 60);
      setTimeout(() => this.playTone(783.99, 0.16, 'triangle', 0.06), 120);
    }
  }

  spawnBurst(x: number, y: number, tier: FeedbackTier, palette = ['#EA580C', '#FBBF24', '#38BDF8', '#F472B6']): Particle[] {
    const count = tier === 'small' ? 5 : tier === 'medium' ? 10 : 18;
    return Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = (tier === 'small' ? 40 : tier === 'medium' ? 75 : 115) * (0.6 + Math.random() * 0.6);
      return {
        id: `pt-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        color: palette[i % palette.length],
        size: tier === 'small' ? 5 : 7,
        life: 1,
      };
    });
  }

  /**
   * คอนเฟตตีฉลอง (canvas-confetti) — origin เป็นสัดส่วนหน้าจอ 0..1
   * พาเลตต์ตรงกับธีม LINE PLAY ของแอป
   */
  celebrate(originX = 0.5, originY = 0.55, scale = 1) {
    const colors = ['#EA580C', '#FFB25C', '#FBBF24', '#38BDF8', '#F472B6', '#22C55E'];
    confetti({
      particleCount: Math.round(70 * scale),
      spread: 75,
      startVelocity: 34 * scale,
      origin: { x: originX, y: originY },
      colors,
      scalar: 0.9,
      ticks: 170,
      disableForReducedMotion: true,
    });
    if (scale >= 1) {
      setTimeout(() => {
        confetti({
          particleCount: 40,
          spread: 95,
          origin: { x: originX, y: originY },
          colors,
          scalar: 0.75,
          ticks: 150,
          disableForReducedMotion: true,
        });
      }, 160);
    }
  }
}

export const gameFeel = new GameFeelEngine();
