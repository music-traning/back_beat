// ============================================================
// BackBeat Trainer — CalibrationEngine
// Measures system audio round-trip latency automatically
// ============================================================

import { audioEngine } from './AudioEngine';
import { TransientDetector } from './TransientDetector';

/** Total number of measurement attempts for the median calculation */
const TOTAL_ATTEMPTS = 3;

/** Maximum time (ms) to wait for the microphone to pick up a pulse */
const DETECTION_TIMEOUT_MS = 2000;

/**
 * Measures the audio system's output→microphone latency by playing a
 * calibration pulse and timing how long the microphone takes to detect it.
 *
 * The result is the median of `TOTAL_ATTEMPTS` measurements, which
 * reduces the impact of individual outliers caused by OS scheduling jitter.
 */
export class CalibrationEngine {
  constructor(
    private audio: typeof audioEngine,
    private detector: TransientDetector,
  ) {}

  // ── Public API ────────────────────────────────────────────

  /**
   * Run the full auto-calibration sequence.
   *
   * Prerequisites:
   *  - `audioEngine.init()` must have been called.
   *  - `audioEngine.initMic()` must have been called (mic permission granted).
   *  - `detector.init()` must have been called (but NOT started yet).
   *
   * @param onProgress  Called before each attempt with (attempt, total).
   *                    Use this to update a progress indicator in the UI.
   * @returns  Median measured latency in milliseconds (always positive).
   * @throws   If the microphone is unavailable, or if any attempt times out.
   */
  async runAutoCalibration(
    onProgress: (attempt: number, total: number) => void,
  ): Promise<number> {
    if (!this.audio.hasMic) {
      throw new Error('CalibrationEngine: microphone is not available. Call audioEngine.initMic() first.');
    }

    const measurements: number[] = [];

    for (let attempt = 1; attempt <= TOTAL_ATTEMPTS; attempt++) {
      onProgress(attempt, TOTAL_ATTEMPTS);

      // Brief pause between attempts so the room echo dies down
      if (attempt > 1) {
        await this.delay(400);
      }

      const latencyMs = await this.measureOnce();
      measurements.push(latencyMs);
    }

    return this.median(measurements);
  }

  // ── Private helpers ───────────────────────────────────────

  /**
   * Perform one calibration measurement.
   *
   * Steps:
   *  1. Arm the transient detector (start listening).
   *  2. Record T1 = AudioContext time just before scheduling the pulse.
   *  3. Schedule the pulse slightly in the future (50 ms buffer so it
   *     is committed to the audio hardware before firing).
   *  4. Wait for a transient event or timeout.
   *  5. Disarm the detector.
   *  6. Compute round-trip latency:
   *       raw = (T2 − T1) × 1000  (includes output + input + system delays)
   *     Divide by 2 to get one-way latency appropriate for compensating
   *     the hit-detection offset.
   *
   * @returns One-way latency in milliseconds.
   */
  private async measureOnce(): Promise<number> {
    const PULSE_OFFSET_SECONDS = 0.05; // schedule 50 ms ahead

    return new Promise<number>((resolve, reject) => {
      let settled = false;
      let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

      const settle = (result: number | Error) => {
        if (settled) return;
        settled = true;

        // Always stop the detector after each attempt to reset debounce state
        this.detector.stop();

        if (timeoutHandle !== null) {
          clearTimeout(timeoutHandle);
          timeoutHandle = null;
        }

        if (result instanceof Error) {
          reject(result);
        } else {
          resolve(result);
        }
      };

      // ── 1. Arm the detector ──────────────────────────────
      this.detector.setOnTransient((detectedTime: number) => {
        // detectedTime = audioEngine.getCurrentTime() at detection moment
        const rawRoundTripMs = (detectedTime - pulseScheduledAt) * 1000;

        // Sanity check — ignore detection before the pulse even plays
        if (rawRoundTripMs < 0) return;

        // One-way (output → mic) latency
        const oneWayMs = rawRoundTripMs / 2;

        settle(oneWayMs);
      });

      this.detector.start();

      // ── 2 & 3. Record T1 and schedule the pulse ──────────
      const t1 = this.audio.getCurrentTime();
      const pulseScheduledAt = t1 + PULSE_OFFSET_SECONDS;
      this.audio.playCalibrationPulse(pulseScheduledAt);

      // ── 4. Timeout guard ──────────────────────────────────
      timeoutHandle = setTimeout(() => {
        settle(new Error(
          `CalibrationEngine: timeout — no transient detected within ${DETECTION_TIMEOUT_MS} ms. ` +
          'Check that the speaker volume is audible and the microphone is active.',
        ));
      }, DETECTION_TIMEOUT_MS);
    });
  }

  /**
   * Return the median value from a sorted copy of `values`.
   * For an even-length array the lower of the two middle values is used
   * (conservative estimate of latency).
   */
  private median(values: number[]): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 1
      ? sorted[mid]
      : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  /** Async delay utility */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
