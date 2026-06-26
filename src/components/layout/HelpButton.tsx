import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import styles from './HelpButton.module.css';

interface HelpButtonProps {
  getContext: () => string;
}

export default function HelpButton({ getContext }: HelpButtonProps) {
  const { openHelp } = useAppStore();
  const [pulsed, setPulsed] = useState(false);

  // Pulse once on mount
  useEffect(() => {
    setPulsed(true);
    const timer = setTimeout(() => setPulsed(false), 7500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <button
      className={`${styles.helpBtn} ${pulsed ? styles.helpBtnPulse : ''}`}
      onClick={() => openHelp(getContext())}
      aria-label="Help"
      title="Help"
    >
      ?
    </button>
  );
}
