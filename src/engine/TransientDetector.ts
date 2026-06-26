// ============================================================
// BackBeat Trainer — TransientDetector
// Detects percussive transients from the microphone input
// ============================================================

import { audioEngine } from './AudioEngine';

interface WorkletMessage {
  type: 'transient';
  rms: number;
}

export class TransientDetector {
  private threshold: number = 0.12;
  private lastTriggerTime: number = 0;

  /**
   * Minimum time (ms) that must elapse between two transient events.
   * 改修: 80msから40msへ短縮し、高速なパッセージの検出漏れを防止
   */
  private readonly DEBOUNCE_MS = 40;

  public fallbackMode: boolean = false;
  private workletNode: AudioWorkletNode | null = null;
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  private scriptNode: ScriptProcessorNode | null = null;
  private _isActive: boolean = false;
  private onTransientCb: ((time: number) => void) | null = null;

  constructor(private audio: typeof audioEngine) {}

  async init(): Promise<void> {
    const ctx = this.audio.getContext();

    if (!this.audio.hasMic) {
      throw new Error('TransientDetector: microphone is not initialised. Call audioEngine.initMic() first.');
    }

    if (typeof AudioWorkletNode !== 'undefined' && ctx.audioWorklet) {
      try {
        await ctx.audioWorklet.addModule('/transient-detector-processor.js');

        this.workletNode = new AudioWorkletNode(ctx, 'transient-detector', {
          numberOfInputs: 1,
          numberOfOutputs: 0,
          processorOptions: {},
        });

        this.workletNode.port.onmessage = (event: MessageEvent<WorkletMessage>) => {
          if (event.data?.type === 'transient') {
            this.handleTransient();
          }
        };

        this.fallbackMode = false;
        return;
      } catch (err) {
        console.warn('TransientDetector: AudioWorklet init failed, using ScriptProcessor fallback.', err);
      }
    }

    this.fallbackMode = true;
    this.initScriptProcessorFallback(ctx);
  }

  // eslint-disable-next-line @typescript-eslint/no-deprecated
  private initScriptProcessorFallback(ctx: AudioContext): void {
    const bufferSize = 256;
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
      this.scriptNode.connect(ctx.destination);
    }

    this._isActive = true;
  }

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

  setOnTransient(cb: (time: number) => void): void {
    this.onTransientCb = cb;
  }

  setThreshold(v: number): void {
    this.threshold = Math.max(0.001, Math.min(1, v));

    if (this.workletNode) {
      this.workletNode.port.postMessage({ type: 'setThreshold', value: this.threshold });
    }
  }

  isActive(): boolean {
    return this._isActive;
  }

  private handleTransient(): void {
    const now = this.audio.getCurrentTime();
    const elapsedMs = (now - this.lastTriggerTime) * 1000;

    if (elapsedMs < this.DEBOUNCE_MS) return;

    this.lastTriggerTime = now;

    if (this.onTransientCb) {
      this.onTransientCb(now);
    }
  }
}