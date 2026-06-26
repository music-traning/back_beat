// ============================================================
// BackBeat Trainer — MetronomeScheduler
// Lookahead scheduler using the Web Audio API clock
// ============================================================

import { audioEngine } from './AudioEngine';
import type { MetronomeConfig, OnBeatCallback } from './types';

export class MetronomeScheduler {
  // ── State ─────────────────────────────────────────────────
  private config: MetronomeConfig | null = null;

  /** AudioContext time of the next beat that must be scheduled */
  private nextBeatTime: number = 0;

  /** Beat position within the current bar (1–4) */
  private currentBeat: number = 1;

  /**
   * Zero-based bar index.
   * During count-in this is negative: −countInBars … −1.
   * Session bar 0 starts when count-in is complete.
   */
  private currentBar: number = 0;

  /** Recursive scheduler timer handle */
  private schedulerTimer: ReturnType<typeof setTimeout> | null = null;

  /** User-supplied callbacks */
  private onBeatCb: OnBeatCallback | null = null;
  private onCountInDoneCb: (() => void) | null = null;

  /** Whether the scheduler is currently running the count-in phase */
  private isCountingIn: boolean = false;

  /** Remaining count-in bars (counts down to 0) */
  private countInBarsRemaining: number = 0;

  /** Flag that prevents double-firing the countInDone callback */
  private countInDoneFired: boolean = false;

  // ── Lookahead constants ───────────────────────────────────

  /**
   * How far ahead (in ms) to schedule beats.
   * Larger = more tolerance for JS jitter, smaller = lower latency visual feedback.
   */
  private readonly LOOKAHEAD_MS = 100;

  /**
   * How often the scheduler loop runs (ms).
   * Must be substantially smaller than LOOKAHEAD_MS.
   */
  private readonly SCHEDULE_INTERVAL_MS = 25;

  // ── Public API ────────────────────────────────────────────

  /**
   * Register the callback that fires whenever a beat is queued.
   * Can be called before or after `start()`.
   */
  setOnBeat(cb: OnBeatCallback): void {
    this.onBeatCb = cb;
  }

  /**
   * Register the callback that fires once when the count-in phase ends
   * (i.e., the first real session beat is scheduled).
   */
  setOnCountInDone(cb: () => void): void {
    this.onCountInDoneCb = cb;
  }

  /** Current 1-based beat position within the bar. */
  getCurrentBeat(): number {
    return this.currentBeat;
  }

  /** Current 0-based bar index (negative during count-in). */
  getCurrentBar(): number {
    return this.currentBar;
  }

  /**
   * Begin metronome playback.
   * Resets all internal state and starts the lookahead scheduler loop.
   */
  start(config: MetronomeConfig): void {
    this.stop(); // clean up any previous run

    this.config             = config;
    this.currentBeat        = 1;
    this.countInDoneFired   = false;

    const countIn = Math.max(0, config.countInBars);

    if (countIn > 0) {
      this.isCountingIn         = true;
      this.countInBarsRemaining = countIn;
      this.currentBar           = -countIn; // e.g. −2, −1 for 2-bar count-in
    } else {
      this.isCountingIn         = false;
      this.countInBarsRemaining = 0;
      this.currentBar           = 0;
    }

    // Start the first beat slightly in the future so the first click has
    // enough time to be scheduled properly.
    this.nextBeatTime = audioEngine.getCurrentTime() + 0.100;

    this.scheduleBeats();
  }

  /**
   * Stop the metronome immediately.
   * Clears the scheduler timer; any already-scheduled audio clicks will
   * still play because they are committed to the Web Audio timeline.
   */
  stop(): void {
    if (this.schedulerTimer !== null) {
      clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }

    this.config = null;
    this.isCountingIn = false;
    this.countInDoneFired = false;
  }

  // ── Private: scheduler loop ───────────────────────────────

  /**
   * Core lookahead scheduling loop.
   * Schedules all beats that fall within the next LOOKAHEAD_MS window,
   * then sets a timeout to run again in SCHEDULE_INTERVAL_MS.
   */
  private scheduleBeats(): void {
    if (!this.config) return;

    const lookaheadSeconds = this.LOOKAHEAD_MS / 1000;
    const now = audioEngine.getCurrentTime();
    const scheduleUntil = now + lookaheadSeconds;

    while (this.nextBeatTime < scheduleUntil) {
      this.scheduleSingleBeat(this.nextBeatTime);
      this.advanceBeat();
    }

    this.schedulerTimer = setTimeout(
      () => this.scheduleBeats(),
      this.SCHEDULE_INTERVAL_MS,
    );
  }

  /**
   * Schedule one beat at `scheduledTime`.
   * Fires the click sound and the onBeat callback.
   */
  private scheduleSingleBeat(scheduledTime: number): void {
    if (!this.config) return;

    const beat   = this.currentBeat as 1 | 2 | 3 | 4;
    const bar    = this.currentBar;
    const muted  = this.isCountingIn ? false : this.isBeatMuted(beat, bar);
    const accent = beat === 1;

    // Always audible during count-in; thereafter respects mute mode
    if (!muted) {
      audioEngine.playClick(scheduledTime, accent, this.config.masterId);
    }

    // Notify the UI layer
    if (this.onBeatCb) {
      this.onBeatCb(beat, bar, scheduledTime, muted);
    }

    // Fire count-in-done callback on the very first real-session beat.
    // bar >= 0 means count-in has ended (currentBar is incremented in
    // advanceBeat *before* this beat is scheduled for bar 0 beat 1).
    if (!this.isCountingIn && bar === 0 && beat === 1 && !this.countInDoneFired) {
      this.countInDoneFired = true;
      if (this.onCountInDoneCb) {
        this.onCountInDoneCb();
      }
    }
  }

  /**
   * Advance the internal beat/bar counters and compute the next beat time.
   * Applies swing timing to even-numbered 8th-note positions.
   */
  private advanceBeat(): void {
    if (!this.config) return;

    const interval = this.getSwungBeatInterval(this.currentBeat);

    this.nextBeatTime += interval;

    if (this.currentBeat === 4) {
      this.currentBeat = 1;
      this.currentBar += 1;

      // Count-in management: decrement bar counter after each completed bar.
      // When countInBarsRemaining reaches 0, the NEXT beat scheduled will be
      // bar 0 beat 1 — the first real session beat.
      if (this.isCountingIn) {
        this.countInBarsRemaining -= 1;
        if (this.countInBarsRemaining <= 0) {
          this.isCountingIn = false;
          // currentBar is now 0 — the next scheduleSingleBeat call
          // will see isCountingIn=false, bar=0, beat=1 and fire the callback.
        }
      }
    } else {
      this.currentBeat += 1;
    }
  }

  // ── Private: timing helpers ───────────────────────────────

  /**
   * Returns the base quarter-note interval in seconds.
   * e.g. 120 BPM → 0.5 s
   */
  private getBeatInterval(): number {
    const bpm = this.config ? this.config.bpm : 120;
    return 60 / bpm;
  }

  /**
   * Returns the duration until the *next* beat, applying swing if enabled.
   *
   * Swing model: In straight feel every beat is exactly one quarter-note.
   * With swing the *second half* of the beat pair is stretched:
   *   - Beats 1 & 3 are "early" — they keep their standard duration
   *   - Beats 2 & 4 are "late" — they add the swing offset
   *
   * The swung 8th note offset formula:
   *   swungEighthMs = beatInterval * (0.5 + swingRatio * 0.1667)
   * at swingRatio 0 this equals beatInterval * 0.5 (straight)
   * at swingRatio 1 this equals beatInterval * 0.667 (triplet swing)
   *
   * @param beat The beat that is *about to play* (1–4).
   */
  private getSwungBeatInterval(beat: number): number {
    const quarterNote = this.getBeatInterval();
    const swing = this.config ? this.config.swingRatio : 0;

    if (swing === 0) return quarterNote;

    // Swing affects the spacing between consecutive beats.
    // Beats 1→2 and 3→4 get a longer gap (the "long" side of the triplet).
    // Beats 2→3 and 4→1 get a shorter gap.
    // Musically: long short | long short | …
    const long  = quarterNote * (0.5 + swing * 0.1667) * 2; // 2 × swung 8th
    const short = quarterNote * 2 - long;

    // Beat positions 1 & 3 are the start of each long-short pair
    if (beat === 1 || beat === 3) {
      return long;
    }
    return short;
  }

  // ── Private: mute logic ───────────────────────────────────

  /**
   * Returns `true` if the click on the given beat/bar should be silenced
   * under the current MuteMode.
   *
   * MuteMode semantics:
   *  'off'           — never mute (all beats play)
   *  '4-1'           — mute the entire 4th bar of every 4-bar phrase
   *                    (bar % 4 === 3, zero-based)
   *  'backbeat-only' — mute beats 1 & 3 (only backbeats 2 & 4 play)
   *  'every-other'   — alternate between full bars and silent bars
   *                    (mute every even bar: bar % 2 === 0)
   *
   * Special: MasterId 'D' overrides all modes and only plays beat 1 of
   * every 4th bar (bar % 4 === 0 && beat === 1).
   */
  private isBeatMuted(beat: number, bar: number): boolean {
    if (!this.config) return false;

    // Master D special rule — extreme minimalism
    if (this.config.masterId === 'D') {
      return !(beat === 1 && bar % 4 === 0);
    }

    switch (this.config.muteMode) {
      case 'off':
        return false;

      case '4-1':
        // Mute the entire 4th bar in each 4-bar phrase (0-indexed → bar 3)
        return bar % 4 === 3;

      case 'backbeat-only':
        // Only beats 2 & 4 are audible (backbeats)
        return beat === 1 || beat === 3;

      case 'every-other':
        // Mute even-numbered bars (0, 2, 4, …) — player fills the silence
        return bar % 2 === 0;

      default:
        return false;
    }
  }
}
