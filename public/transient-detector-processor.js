/**
 * TransientDetectorProcessor
 *
 * AudioWorkletProcessor that detects percussive transients in the microphone
 * input by monitoring RMS level and its rate-of-change.
 *
 * Messages received (port.onmessage):
 *   { type: 'setThreshold', value: number }  — update RMS threshold
 *
 * Messages posted (port.postMessage):
 *   { type: 'transient', rms: number }       — transient detected
 */
class TransientDetectorProcessor extends AudioWorkletProcessor {
  constructor() {
    super();

    /** RMS level required to trigger a transient */
    this.threshold = 0.12;

    /** RMS from the previous block — used to detect fast rises */
    this.lastRms = 0;

    /**
     * Minimum number of blocks that must pass between consecutive transients.
     * At the default 128-sample block size and 44100 Hz this is ~3 ms per block,
     * so 25 blocks ≈ 75 ms silence guard.
     */
    this.blocksSinceLastTrigger = 0;
    this.DEBOUNCE_BLOCKS = 25;

    this.port.onmessage = (event) => {
      if (event.data && event.data.type === 'setThreshold') {
        const v = event.data.value;
        if (typeof v === 'number' && v > 0 && v <= 1) {
          this.threshold = v;
        }
      }
    };
  }

  /**
   * @param {Float32Array[][]} inputs  - Array of input channel arrays
   * @returns {boolean} - Keep processor alive
   */
  process(inputs) {
    const input = inputs[0];

    // Nothing connected yet — stay alive
    if (!input || !input[0] || input[0].length === 0) {
      this.blocksSinceLastTrigger++;
      return true;
    }

    const channel = input[0];
    const len = channel.length;

    // ── Compute RMS for this block ──────────────────────────
    let sum = 0;
    for (let i = 0; i < len; i++) {
      sum += channel[i] * channel[i];
    }
    const rms = Math.sqrt(sum / len);

    // ── Transient detection ─────────────────────────────────
    // Two conditions must both be true:
    //   1. RMS exceeds absolute threshold (signal is loud enough)
    //   2. RMS is at least 2.5× the previous block (fast onset)
    // Plus debounce guard so one drum hit doesn't fire multiple events.
    this.blocksSinceLastTrigger++;

    const fastRise = this.lastRms < 1e-6
      ? rms > this.threshold                  // first non-zero block
      : rms > this.lastRms * 2.5;

    if (
      rms > this.threshold &&
      fastRise &&
      this.blocksSinceLastTrigger >= this.DEBOUNCE_BLOCKS
    ) {
      this.port.postMessage({ type: 'transient', rms });
      this.blocksSinceLastTrigger = 0;
    }

    this.lastRms = rms;
    return true;
  }
}

registerProcessor('transient-detector', TransientDetectorProcessor);
