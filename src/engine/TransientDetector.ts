// ============================================================
// BackBeat Trainer — TransientDetector
// Detects percussive transients from the microphone input
// ============================================================

import { audioEngine } from './AudioEngine';

/** The shape of messages arriving from the AudioWorklet */
interface WorkletMessage {
  type: 'transient';
  rms: number;
}

export class TransientDetector {
  // ── Configuration ─────────────────────────────────────────

  /** RMS level required to consider audio a transient */
  private threshold: number = 0.12;

  /**
   * AudioContext time of the last accepted transient.
   * Used to enforce the debounce guard.
   */
  private lastTriggerTime: number = 0;

  /**
   * Minimum time (ms) that must elapse between two transient events.
   * Prevents a single drum hit from being counted multiple times.
   */
  private readonly DEBOUNCE_MS = 80;

  // ── State ─────────────────────────────────────────────────

  /** `true` when AudioWorklet is unavailable and we fall back to ScriptProcessor */
  public fallbackMode: boolean = false;

  private workletNode: AudioWorkletNode | null = null;

  /** @deprecated ScriptProcessorNode fallback for Safari / older browsers */
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  private scriptNode: ScriptProcessorNode | null = null;

  private _isActive: boolean = false;

  // ── Callbacks ─────────────────────────────────────────────

  /**
   * Called with the AudioContext time at which a transient was detected.
   */
  private onTransientCb: ((time: number) => void) | null = null;

  // ── Constructor ───────────────────────────────────────────

  constructor(private audio: typeof audioEngine) {}

  // ── Initialisation ────────────────────────────────────────

  /**
   * Attempt to load the AudioWorklet module and create the processing chain.
   * Falls back to ScriptProcessorNode if the Worklet API is unavailable.
   *
   * Must be called *after* `audioEngine.initMic()`.
   */
  async init(): Promise<void> {
    const ctx = this.audio.getContext();

    if (!this.audio.hasMic) {
      throw new Error('TransientDetector: microphone is not initialised. Call audioEngine.initMic() first.');
    }

    // ── Try AudioWorklet path ──────────────────────────────
    if (typeof AudioWorkletNode !== 'undefined' && ctx.audioWorklet) {
      try {
        await ctx.audioWorklet.addModule('/transient-detector-processor.js');

        this.workletNode = new AudioWorkletNode(ctx, 'transient-detector', {
          numberOfInputs: 1,
          numberOfOutputs: 0, // no audio output needed
          processorOptions: {},
        });

        this.workletNode.port.onmessage = (event: MessageEvent<WorkletMessage>) => {
          if (event.data?.type === 'transient') {
            this.handleTransient();
          }
        };

        this.fallbackMode = false;
        return; // success — don't fall through to fallback
      } catch (err) {
        console.warn('TransientDetector: AudioWorklet init failed, using ScriptProcessor fallback.', err);
      }
    }

    // ── ScriptProcessorNode fallback ───────────────────────
    this.fallbackMode = true;
    this.initScriptProcessorFallback(ctx);
  }

  /**
   * Sets up a legacy ScriptProcessorNode for environments without Worklet
   * support (e.g. older Safari versions).
   */
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  private initScriptProcessorFallback(ctx: AudioContext): void {
    const bufferSize = 256;
    // createScriptProcessor is deprecated but still the broadest fallback
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    this.scriptNode = ctx.createScriptProcessor(bufferSize, 1, 1);

    let lastRms = 0;

    this.scriptNode.onaudioprocess = (event: AudioProcessingEvent) => {
      const channel = event.inputBuffer.getChannelData(0);
      const len = channel.length;

      let sum = 0;
      for (let i = 0; i < len; i++) {
        sum += channel[i] * channel[i];
      }
      const rms = Math.sqrt(sum / len);

      const fastRise = lastRms < 1e-6
        ? rms > this.threshold
        : rms > lastRms * 2.5;

      if (rms > this.threshold && fastRise) {
        this.handleTransient();
      }

      lastRms = rms;
    };
  }

  // ── Connect / disconnect ──────────────────────────────────

  /**
   * Connect the processing node to the microphone source and begin detection.
   */
  start(): void {
    if (this._isActive) return;
    const source = this.audio.micSourceNode;
    if (!source) {
      throw new Error('TransientDetector: no mic source node. Call audioEngine.initMic() first.');
    }

    if (this.workletNode) {
      source.connect(this.workletNode);
    } else if (this.scriptNode) {
      const ctx = this.audio.getContext();
      source.connect(this.scriptNode);
      // ScriptProcessorNode must be connected to destination to fire callbacks
      this.scriptNode.connect(ctx.destination);
    }

    this._isActive = true;
  }

  /**
   * Disconnect the processing node and stop detection.
   * The node itself is NOT destroyed; call `start()` again to resume.
   */
  stop(): void {
    if (!this._isActive) return;
    const source = this.audio.micSourceNode;

    if (this.workletNode) {
      try { source?.disconnect(this.workletNode); } catch { /* ignore */ }
    }

    if (this.scriptNode) {
      try { source?.disconnect(this.scriptNode); } catch { /* ignore */ }
      try {
        const ctx = this.audio.getContext();
        this.scriptNode.disconnect(ctx.destination);
      } catch { /* ignore */ }
    }

    this._isActive = false;
  }

  /**
   * Fully tear down the detector. Cannot be restarted after this.
   */
  dispose(): void {
    this.stop();

    if (this.workletNode) {
      try { this.workletNode.disconnect(); } catch { /* ignore */ }
      this.workletNode = null;
    }

    if (this.scriptNode) {
      try { this.scriptNode.disconnect(); } catch { /* ignore */ }
      this.scriptNode = null;
    }

    this.onTransientCb = null;
  }

  // ── Configuration ─────────────────────────────────────────

  /** Register the callback to be called on each detected transient. */
  setOnTransient(cb: (time: number) => void): void {
    this.onTransientCb = cb;
  }

  /**
   * Update the RMS detection threshold.
   * @param v Value in the range (0, 1]. Default: 0.12.
   */
  setThreshold(v: number): void {
    this.threshold = Math.max(0.001, Math.min(1, v));

    // Forward threshold update to the Worklet if running
    if (this.workletNode) {
      this.workletNode.port.postMessage({ type: 'setThreshold', value: this.threshold });
    }
  }

  /** `true` when the detector is connected and running. */
  isActive(): boolean {
    return this._isActive;
  }

  // ── Internal transient handler ────────────────────────────

  /**
   * Called whenever the worklet or script processor detects a transient.
   * Applies the debounce guard and then invokes the user callback.
   */
  private handleTransient(): void {
    const now = this.audio.getCurrentTime();
    const elapsedMs = (now - this.lastTriggerTime) * 1000;

    if (elapsedMs < this.DEBOUNCE_MS) return; // still in debounce window

    this.lastTriggerTime = now;

    if (this.onTransientCb) {
      this.onTransientCb(now);
    }
  }
}
