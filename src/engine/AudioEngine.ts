// ============================================================
// BackBeat Trainer — AudioEngine
// Singleton Web Audio API manager
// ============================================================

import type { MasterId } from './types';

// ── Custom Errors for UI Handling ───────────────────────────

export class MicPermissionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MicPermissionError';
  }
}

export class MicNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MicNotFoundError';
  }
}

// ── Per-master click characteristics ─────────────────────────

interface ClickProfile {
  /** Oscillator frequency in Hz */
  frequency: number;
  /** Total click duration in seconds */
  duration: number;
  /** Peak gain for normal (non-accent) click */
  gain: number;
}

interface AccentClickProfile extends ClickProfile {
  /** Peak gain for the accented beat-1 click */
  accentGain: number;
  /** Accent frequency override (Hz) */
  accentFrequency: number;
  /** Accent duration override (seconds) */
  accentDuration: number;
}

const MASTER_CLICK_PROFILES: Record<MasterId, AccentClickProfile> = {
  A: { frequency: 800, duration: 0.050, gain: 0.7, accentFrequency: 1200, accentDuration: 0.080, accentGain: 0.9 },
  B: { frequency: 800, duration: 0.050, gain: 0.7, accentFrequency: 1200, accentDuration: 0.080, accentGain: 0.9 },
  C: { frequency: 800, duration: 0.050, gain: 0.7, accentFrequency: 1200, accentDuration: 0.080, accentGain: 0.9 },
  D: { frequency: 600, duration: 0.030, gain: 0.3, accentFrequency: 700,  accentDuration: 0.040, accentGain: 0.35 },
  E: { frequency: 800, duration: 0.050, gain: 0.7, accentFrequency: 1200, accentDuration: 0.080, accentGain: 0.9 },
  F: { frequency: 900, duration: 0.055, gain: 0.75, accentFrequency: 1300, accentDuration: 0.085, accentGain: 0.9 },
  G: { frequency: 750, duration: 0.045, gain: 0.65, accentFrequency: 1100, accentDuration: 0.075, accentGain: 0.85 },
  H: { frequency: 850, duration: 0.060, gain: 0.8,  accentFrequency: 1250, accentDuration: 0.090, accentGain: 0.95 },
};

// ── AudioEngine class ─────────────────────────────────────────

class AudioEngine {
  private context: AudioContext | null = null;
  private micStream: MediaStream | null = null;

  /** Exposed publicly so TransientDetector can connect to it */
  public micSourceNode: MediaStreamAudioSourceNode | null = null;

  // ── Lifecycle ─────────────────────────────────────────────

  async init(): Promise<void> {
    if (this.context) return;

    this.context = new AudioContext({
      latencyHint: 'interactive',
    });

    if (this.context.state === 'suspended') {
      await this.context.resume();
    }
  }

  async resume(): Promise<void> {
    if (this.context && this.context.state === 'suspended') {
      await this.context.resume();
    }
  }

  getContext(): AudioContext {
    if (!this.context) {
      throw new Error('AudioEngine: AudioContext is not initialised. Call init() first.');
    }
    return this.context;
  }

  getCurrentTime(): number {
    return this.context ? this.context.currentTime : 0;
  }

  // ── Click synthesis ───────────────────────────────────────

  playClick(
    scheduledTime: number,
    isAccent: boolean,
    masterId: MasterId,
    volume: number = 1,
  ): void {
    const ctx = this.getContext();
    const profile = MASTER_CLICK_PROFILES[masterId];

    const frequency  = isAccent ? profile.accentFrequency  : profile.frequency;
    const duration   = isAccent ? profile.accentDuration   : profile.duration;
    const peakGain   = (isAccent ? profile.accentGain      : profile.gain) * volume;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, scheduledTime);

    const gainNode = ctx.createGain();
    const attackDuration  = 0.001;
    const decayStart      = scheduledTime + attackDuration;
    const decayEnd        = scheduledTime + duration;

    gainNode.gain.setValueAtTime(0, scheduledTime);
    gainNode.gain.linearRampToValueAtTime(peakGain, decayStart);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, decayEnd);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(scheduledTime);
    osc.stop(decayEnd + 0.010);

    osc.onended = () => {
      try { osc.disconnect(); } catch { /* already disconnected */ }
      try { gainNode.disconnect(); } catch { /* already disconnected */ }
    };
  }

  // ── Microphone ────────────────────────────────────────────

  async initMic(): Promise<void> {
    if (this.micStream) return;

    const ctx = this.getContext();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      this.micStream    = stream;
      this.micSourceNode = ctx.createMediaStreamSource(stream);
    } catch (err: any) {
      // エラー名を判定して、UI側でキャッチしやすいカスタムエラーを投げる
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        throw new MicPermissionError('マイクへのアクセスが拒否されました。ブラウザの設定で許可してください。');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        throw new MicNotFoundError('マイクが見つかりません。マイクが接続されているか確認してください。');
      } else {
        throw new Error(`マイクの初期化に失敗しました: ${err.message || err.name}`);
      }
    }
  }

  async releaseMic(): Promise<void> {
    if (this.micSourceNode) {
      try { this.micSourceNode.disconnect(); } catch { /* ignore */ }
      this.micSourceNode = null;
    }

    if (this.micStream) {
      this.micStream.getTracks().forEach((track) => track.stop());
      this.micStream = null;
    }
  }

  get hasMic(): boolean {
    return this.micStream !== null && this.micSourceNode !== null;
  }

  // ── Calibration pulse ─────────────────────────────────────

  playCalibrationPulse(scheduledTime: number): void {
    const ctx = this.getContext();

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, scheduledTime);

    const gainNode = ctx.createGain();
    const pulseDuration = 0.005;

    gainNode.gain.setValueAtTime(0, scheduledTime);
    gainNode.gain.linearRampToValueAtTime(0.8, scheduledTime + 0.0005);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, scheduledTime + pulseDuration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(scheduledTime);
    osc.stop(scheduledTime + pulseDuration + 0.010);

    osc.onended = () => {
      try { osc.disconnect(); } catch { /* ignore */ }
      try { gainNode.disconnect(); } catch { /* ignore */ }
    };
  }
}

// Export singleton instance
export const audioEngine = new AudioEngine();