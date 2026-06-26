import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Judgment } from '@/engine/masters/MasterBase';
import styles from './FeedbackText.module.css';

interface FeedbackTextProps {
  text: string;
  judgment: Judgment | null;
  masterColor: string;
}

interface FeedbackItem {
  id: number;
  text: string;
  judgment: Judgment | null;
}

let idCounter = 0;

export default function FeedbackText({ text, judgment }: FeedbackTextProps) {
  const [items, setItems] = useState<FeedbackItem[]>([]);

  // When text changes (non-empty), add a new item
  useEffect(() => {
    if (!text) return;

    const id = ++idCounter;
    const item: FeedbackItem = { id, text, judgment };
    setItems((prev) => [...prev, item]);

    // Auto-remove after 3s
    const timer = setTimeout(() => {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }, 3000);

    return () => clearTimeout(timer);
  }, [text, judgment]);

  const getColorClass = (j: Judgment | null): string => {
    switch (j) {
      case 'just': return styles.just;
      case 'early': return styles.early;
      case 'late': return styles.late;
      case 'miss': return styles.miss;
      default: return '';
    }
  };

  return (
    <div className={styles.container} aria-live="polite" aria-atomic="true">
      <AnimatePresence mode="popLayout">
        {items.slice(-1).map((item) => (
          <motion.p
            key={item.id}
            className={`${styles.text} ${getColorClass(item.judgment)}`}
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96, transition: { duration: 0.25 } }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
          >
            {item.text}
          </motion.p>
        ))}
      </AnimatePresence>
    </div>
  );
}
