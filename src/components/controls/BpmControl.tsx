import { useState, useCallback } from 'react';
import type { KeyboardEvent } from 'react';
import { useTranslation } from '@/i18n/react';
import { useMetronomeStore } from '@/store/useMetronomeStore';
import styles from './BpmControl.module.css';

export default function BpmControl() {
  const { t } = useTranslation();
  const { bpm, setBpm } = useMetronomeStore();
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState('');

  const startEdit = () => {
    setEditValue(String(bpm));
    setEditing(true);
  };

  const commitEdit = useCallback(() => {
    const v = parseInt(editValue, 10);
    if (!isNaN(v)) setBpm(v);
    setEditing(false);
  }, [editValue, setBpm]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') commitEdit();
    if (e.key === 'Escape') setEditing(false);
  };

  return (
    <div className={styles.wrapper}>
      {editing ? (
        <input
          type="number"
          className={styles.bpmInput}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={handleKeyDown}
          min={40}
          max={240}
          autoFocus
        />
      ) : (
        <button
          className={styles.bpmDisplay}
          onClick={startEdit}
          title="Click to edit BPM"
          aria-label={`BPM: ${bpm}. Click to edit.`}
        >
          {bpm}
        </button>
      )}

      <span className={styles.bpmLabel}>{t('controls.bpm')}</span>

      <input
        type="range"
        className={styles.slider}
        min={40}
        max={240}
        step={1}
        value={bpm}
        onChange={(e) => setBpm(Number(e.target.value))}
        aria-label="BPM slider"
      />

      <div className={styles.btnRow}>
        <button className={styles.stepBtn} onClick={() => setBpm(bpm - 5)}>∁E</button>
        <button className={styles.stepBtn} onClick={() => setBpm(bpm - 1)}>∁E</button>
        <button className={styles.stepBtn} onClick={() => setBpm(bpm + 1)}>+1</button>
        <button className={styles.stepBtn} onClick={() => setBpm(bpm + 5)}>+5</button>
      </div>
    </div>
  );
}
