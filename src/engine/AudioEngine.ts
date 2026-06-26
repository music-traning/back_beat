// ============================================================
// BackBeat Trainer — AudioEngine
// Singleton Web Audio API manager
// ============================================================

import type { MasterId } from './types';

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
  // Default profiles — most masters use a crisp mid-frequency click
  A: { frequency: 800, duration: 0.050, gain: 0.7, accentFrequency: 1200, accentDuration: 0.080, accentGain: 0.9 },
  B: { frequency: 800, duration: 0.050, gain: 0.7, accentFrequency: 1200, accentDuration: 0.080, accentGain: 0.9 },
  C: { frequency: 800, duration: 0.050, gain: 0.7, accentFrequency: 1200, accentDuration: 0.080, accentGain: 0.9 },
  // Master D — "Void" — very soft, low-pitched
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

  /**
   * Creates the AudioContext on first call (must be triggered by a user
   * gesture on browsers that require it).  Safe to call multiple times.
   */
  async init(): Promise<void> {
    if (this.context) return;

    this.context = new AudioContext({
      // Request a low-latency configuration where supported
      latencyHint: 'interactive',
    });

    // Some browsers start the context in 'suspended' state even without an
    // autoplay policy issue — resume immediately.
    if (this.context.state === 'suspended') {
      await this.context.resume();
    }
  }

  /**
   * Resume a suspended AudioContext.  Call this inside user-interaction
   * handlers (e.g., button clicks) on mobile browsers.
   */
  async resume(): Promise<void> {
    if (this.context && this.context.state === 'suspended') {
      await this.context.resume();
    }
  }

  /**
   * Returns the AudioContext.
   * @throws {Error} if `init()` has not been called yet.
   */
  getContext(): AudioContext {
    if (!this.context) {
      throw new Error('AudioEngine: AudioContext is not initialised. Call init() first.');
    }
    return this.context;
  }

  /**
   * Safe accessor for AudioContext.currentTime.
   * Returns 0 before the engine is initialised.
   */
  getCurrentTime(): number {
    return this.context ? this.context.currentTime : 0;
  }

  // ── Click synthesis ───────────────────────────────────────

  /**
   * Schedule a synthesised click sound at `scheduledTime`.
   *
   * @param scheduledTime  AudioContext time (seconds) at which to play.
   * @param isAccent       `true` for beat-1 accent.
   * @param masterId       Controls click timbre.
   * @param volume         Optional master volume multiplier (0–1, default 1).
   */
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

    // ── Oscillator ──────────────────────────────────────────
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, scheduledTime);

    // ── Gain envelope (attack + exponential decay) ──────────
    const gainNode = ctx.createGain();
    const attackDuration  = 0.001; // 1 ms attack
    const decayStart      = scheduledTime + attackDuration;
    const decayEnd        = scheduledTime + duration;

    gainNode.gain.setValueAtTime(0, scheduledTime);
    gainNode.gain.linearRampToValueAtTime(peakGain, decayStart);
    // Clamp target to a tiny positive value to avoid Web Audio log-of-zero errors
    gainNode.gain.exponentialRampToValueAtTime(0.0001, decayEnd);

    // ── Graph: osc → gain → destination ────────────────────
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Schedule start and auto-stop 10 ms after the click ends (cleanup)
    osc.start(scheduledTime);
    osc.stop(decayEnd + 0.010);

    // Disconnect nodes after they are no longer needed to free memory
    osc.onended = () => {
      try { osc.disconnect(); } catch { /* already disconnected */ }
      try { gainNode.disconnect(); } catch { /* already disconnected */ }
    };
  }

  // ── Microphone ────────────────────────────────────────────

  /**
   * Request microphone access and create a MediaStreamAudioSourceNode.
   * Subsequent calls are no-ops if the mic is already active.
   */
  async initMic(): Promise<void> {
    if (this.micStream) return; // already active

    const ctx = this.getContext();

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    });

    this.micStream    = stream;
    this.micSourceNode = ctx.createMediaStreamSource(stream);
  }

  /**
   * Stop all microphone tracks and release the source node.
   */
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

  /** `true` when the microphone is active and connected. */
  get hasMic(): boolean {
    return this.micStream !== null && this.micSourceNode !== null;
  }

  // ── Calibration pulse ─────────────────────────────────────

  /**
   * Play a sharp 1 kHz calibration pulse at `scheduledTime`.
   * This is played through the speaker so the microphone can detect it;
   * the round-trip delay is used to measure system audio latency.
   */
  playCalibrationPulse(scheduledTime: number): void {
    const ctx = this.getContext();

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, scheduledTime);

    const gainNode = ctx.createGain();
    const pulseDuration = 0.005; // 5 ms

    gainNode.gain.setValueAtTime(0, scheduledTime);
    gainNode.gain.linearRampToValueAtTime(0.8, scheduledTime + 0.0005); // 0.5 ms attack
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
