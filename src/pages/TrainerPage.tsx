import { useEffect, useRef, useCallback, useState } from 'react';
import { useTranslation } from '@/i18n/react';
import { useAppStore } from '@/store/useAppStore';
import { useMetronomeStore } from '@/store/useMetronomeStore';
import { useSessionStore } from '@/store/useSessionStore';
import { getMaster } from '@/engine/masters/index';
import BeatCircle from '@/components/trainer/BeatCircle';
import FeedbackText from '@/components/trainer/FeedbackText';
import FootGraphic from '@/components/trainer/FootGraphic';
import BpmControl from '@/components/controls/BpmControl';
import TapTempo from '@/components/controls/TapTempo';
import SwingControl from '@/components/controls/SwingControl';
import MuteControl from '@/components/controls/MuteControl';
import ModeToggle from '@/components/controls/ModeToggle';
import styles from './TrainerPage.module.css';
import type { Judgment } from '@/engine/masters/MasterBase';
import type { HitRecord } from '@/engine/types';

interface HitMarker {
  id: string;
  angle: number;
  judgment: Judgment;
  opacity: number;
}

export default function TrainerPage() {
  const { t } = useTranslation();
  const { selectedMasterId, getEffectiveOffset } = useAppStore();
  const {
    isPlaying, bpm, swingRatio, muteMode, countInBars,
    currentBeat, isCountingIn, blindMode, footBeat,
    micActive, micThreshold, lastHit,
    setPlaying, setBeat, setCountingIn, setMicActive, setMicThreshold,
  } = useMetronomeStore();
  const { startSession, recordHit: sessionRecordHit, endSession } = useSessionStore();

  const [markers, setMarkers] = useState<HitMarker[]>([]);

  const master = getMaster(selectedMasterId);
  const masterColor = master.config.colorPrimary;

  const pendingBeats = useRef<{ beat: number; scheduledTime: number }[]>([]);
  const audioInitialized = useRef(false);
  const schedulerRef = useRef<import('@/engine/MetronomeScheduler').MetronomeScheduler | null>(null);
  const detectorRef = useRef<import('@/engine/TransientDetector').TransientDetector | null>(null);

  const justZone = master.getJustZone(swingRatio);
  const beatMs = 60000 / bpm;
  const justZoneStartAngle = ((justZone.startMs / beatMs) * 90 + 360) % 360;
  const justZoneEndAngle = ((justZone.endMs / beatMs) * 90 + 360) % 360;

  const initAudio = useCallback(async () => {
    if (audioInitialized.current) return;
    const { audioEngine } = await import('@/engine/AudioEngine');
    await audioEngine.init();
    await audioEngine.resume();
    audioInitialized.current = true;
  }, []);

  const handleTransient = useCallback(async (detectedTime: number) => {
    if (!useMetronomeStore.getState().isPlaying || useMetronomeStore.getState().isCountingIn) return;
    if (pendingBeats.current.length === 0) return;

    const calOffset = getEffectiveOffset();
    const correctedTime = detectedTime - calOffset / 1000;

    let closest = pendingBeats.current[0];
    let minDiff = Math.abs(correctedTime - closest.scheduledTime);
    for (const pb of pendingBeats.current) {
      const diff = Math.abs(correctedTime - pb.scheduledTime);
      if (diff < minDiff) { minDiff = diff; closest = pb; }
    }

    const currentMaster = getMaster(useAppStore.getState().selectedMasterId);
    const state = useMetronomeStore.getState();
    const offsetMs = (correctedTime - closest.scheduledTime) * 1000 + calOffset;
    const result = currentMaster.judge(offsetMs, state.swingRatio);

    state.recordHit(result.judgment, result.offsetMs, result.feedbackKey);

    const hit: HitRecord = {
      timestamp: Date.now(), offsetMs: result.offsetMs,
      judgment: result.judgment, beat: closest.beat,
      bpm: state.bpm, masterId: useAppStore.getState().selectedMasterId,
    };
    sessionRecordHit(hit);

    const angle = (((closest.beat - 1) / 4) * 360 - 90 + 360) % 360;
    const markerId = `${Date.now()}-${Math.random()}`;
    setMarkers((prev) => [...prev.slice(-15), { id: markerId, angle, judgment: result.judgment, opacity: 1 }]);
    setTimeout(() => setMarkers((prev) => prev.map((m) => m.id === markerId ? { ...m, opacity: 0 } : m)), 1500);
    setTimeout(() => setMarkers((prev) => prev.filter((m) => m.id !== markerId)), 2000);
  }, [getEffectiveOffset, sessionRecordHit]);

  const handleStart = useCallback(async () => {
    await initAudio();
    const { MetronomeScheduler } = await import('@/engine/MetronomeScheduler');
    const { audioEngine } = await import('@/engine/AudioEngine');

    schedulerRef.current?.stop();
    const scheduler = new MetronomeScheduler();
    schedulerRef.current = scheduler;

    scheduler.setOnBeat((beat: number, bar: number, scheduledTime: number) => {
      useMetronomeStore.getState().setBeat(beat, bar);
      if (bar < 0) useMetronomeStore.getState().setCountingIn(true);
      pendingBeats.current.push({ beat, scheduledTime });
      if (pendingBeats.current.length > 16) pendingBeats.current.shift();
    });
    scheduler.setOnCountInDone(() => useMetronomeStore.getState().setCountingIn(false));

    const state = useMetronomeStore.getState();
    const appState = useAppStore.getState();
    scheduler.start({
      bpm: state.bpm, swingRatio: state.swingRatio,
      muteMode: state.muteMode, masterId: appState.selectedMasterId,
      countInBars: state.countInBars, footBeat: state.footBeat,
    });
    startSession(appState.selectedMasterId, state.bpm, state.swingRatio);
    setPlaying(true);
    pendingBeats.current = [];
    setMarkers([]);

    if (state.micActive) {
      try {
        detectorRef.current?.stop();
        const { TransientDetector } = await import('@/engine/TransientDetector');
        const detector = new TransientDetector(audioEngine);
        detectorRef.current = detector;
        await detector.init();
        detector.setThreshold(state.micThreshold);
        detector.setOnTransient(handleTransient);
        detector.start();
      } catch (e: any) {
        console.warn('Mic init failed:', e);
        // セッションを停止し、エラーをストアに通知してUIをロックする
        schedulerRef.current?.stop();
        setPlaying(false);
        useAppStore.getState().setMicError(
          e.message || 'マイクまたは検出器の初期化に失敗しました。デバイスの音量や権限を確認してください。'
        );
      }
    }
  }, [initAudio, startSession, setPlaying, handleTransient]);

  const handleStop = useCallback(async () => {
    schedulerRef.current?.stop();
    detectorRef.current?.stop();
    setPlaying(false);
    setCountingIn(false);
    setBeat(1, 0);
    setMarkers([]);
    await endSession();
    pendingBeats.current = [];
  }, [setPlaying, setCountingIn, setBeat, endSession]);

  const handleMicToggle = useCallback(async () => {
    if (!micActive) {
      await initAudio();
      try {
        const { audioEngine } = await import('@/engine/AudioEngine');
        await audioEngine.initMic();
        setMicActive(true);
      } catch (error: any) {
        setMicActive(false);
        useAppStore.getState().setMicError(
          error.message || 'マイクの起動に失敗しました。ブラウザの設定を確認してください。'
        );
      }
    } else {
      detectorRef.current?.stop();
      setMicActive(false);
    }
  }, [micActive, initAudio, setMicActive]);

  useEffect(() => () => {
    schedulerRef.current?.stop();
    detectorRef.current?.stop();
  }, []);

  const feedbackText = lastHit ? t(lastHit.feedbackKey as Parameters<typeof t>[0]) : '';

  return (
    <div className={styles.page}>
      {/* Master badge */}
      <div className={styles.masterBadge} style={{ color: masterColor, borderColor: masterColor }}>
        <span className={styles.masterBadgeLetter}>{selectedMasterId}</span>
        <span className={styles.masterBadgeName}>
          {t(`masters.${selectedMasterId}.name` as Parameters<typeof t>[0])}
        </span>
      </div>

      {/* Main circle */}
      <div className={styles.circleArea}>
        <BeatCircle
          isPlaying={isPlaying}
          currentBeat={currentBeat}
          bpm={bpm}
          isCountingIn={isCountingIn}
          blindMode={blindMode}
          hits={markers}
          justZoneStart={justZoneStartAngle}
          justZoneEnd={justZoneEndAngle}
          masterColor={masterColor}
          footBeat={footBeat}
        />
      </div>

      {/* Feedback */}
      <div className={styles.feedbackArea}>
        <FeedbackText
          text={feedbackText}
          judgment={lastHit?.judgment ?? null}
          masterColor={masterColor}
        />
      </div>

      {/* Foot graphic */}
      <FootGraphic
        currentBeat={currentBeat}
        isPlaying={isPlaying}
        footBeat={footBeat}
        blindMode={blindMode}
      />

      {/* Controls */}
      <div className={styles.controlsGrid}>
        <BpmControl />
        <TapTempo />
        <SwingControl />
      </div>

      <div className={styles.controlsRow}>
        <MuteControl />
        <ModeToggle />
      </div>

      {/* Transport */}
      <div className={styles.transportRow}>
        <button
          className={`${styles.micBtn} ${micActive ? styles.micActive : ''}`}
          onClick={handleMicToggle}
          title={t('controls.mic')}
          aria-label={t('controls.mic')}
        >🎤</button>

        <button
          id="trainer-start-stop"
          className={`${styles.startBtn} ${isPlaying ? styles.stopBtn : ''}`}
          onClick={isPlaying ? handleStop : handleStart}
          style={isPlaying ? {} : {
            borderColor: masterColor,
            color: masterColor,
            boxShadow: `0 0 24px ${masterColor}60`,
          }}
        >
          {isPlaying ? t('controls.stop') : t('controls.start')}
        </button>

        {micActive && (
          <div className={styles.thresholdWrap}>
            <label className={styles.thresholdLabel}>{t('controls.micThreshold')}</label>
            <input
              type="range" min="0.02" max="0.5" step="0.01"
              value={micThreshold}
              onChange={(e) => setMicThreshold(parseFloat(e.target.value))}
            />
          </div>
        )}
      </div>

      {/* Philosophy */}
      <div
        className={styles.philosophy}
        style={{ color: masterColor, textShadow: `0 0 10px ${masterColor}80` }}
      >
        "{t(`masters.${selectedMasterId}.philosophy` as Parameters<typeof t>[0])}"
      </div>
    </div>
  );
}