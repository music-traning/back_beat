import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from '@/i18n/react';
import { useAppStore } from '@/store/useAppStore';
import { ja } from '@/i18n/ja';
import { en } from '@/i18n/en';
import styles from './HelpModal.module.css';

// ─── Types ──────────────────────────────────────────────────────────────────
interface HelpSection {
  icon: string;
  heading: string;
  items: string[];
  note?: string;
}
interface HelpPage {
  title: string;
  sections: HelpSection[];
}

// ─── Animation variants ────────────────────────────────────────────────────
const overlayVariants = { hidden: { opacity: 0 }, visible: { opacity: 1 } };
const modalVariants = {
  hidden: { opacity: 0, scale: 0.92, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring' as const, stiffness: 320, damping: 28 } },
  exit: { opacity: 0, scale: 0.95, y: 10, transition: { duration: 0.18 } },
};

// ─── Judgment badge ────────────────────────────────────────────────────────
function Badge({ kind, label }: { kind: 'just' | 'early' | 'late' | 'miss'; label: string }) {
  const cls = { just: styles.tagJust, early: styles.tagEarly, late: styles.tagLate, miss: styles.tagMiss };
  return <span className={`${styles.tag} ${cls[kind]}`}>{label}</span>;
}

// ─── Build help pages from raw translation object ─────────────────────────
function buildPages(tr: typeof ja | typeof en): Record<string, HelpPage> {
  const h = tr.help as Record<string, any>;

  return {
    trainer: {
      title: h.trainer.title,
      sections: [
        {
          icon: '▶',
          heading: h.trainer.sec.start.heading,
          items: [
            h.trainer.sec.start[1],
            h.trainer.sec.start[2],
            h.trainer.sec.start[3],
            h.trainer.sec.start[4],
            h.trainer.sec.start[5],
          ],
        },
        {
          icon: '⭕',
          heading: h.trainer.sec.circle.heading,
          items: [
            h.trainer.sec.circle[1],
            h.trainer.sec.circle[2],
            h.trainer.sec.circle[3],
          ],
          note: h.trainer.sec.circle.note,
        },
        {
          icon: '⚡',
          heading: h.trainer.sec.judgment.heading,
          items: [
            h.trainer.sec.judgment.just,
            h.trainer.sec.judgment.early,
            h.trainer.sec.judgment.late,
            h.trainer.sec.judgment.miss,
          ],
        },
        {
          icon: '🎛',
          heading: h.trainer.sec.controls.heading,
          items: [
            h.trainer.sec.controls.bpm,
            h.trainer.sec.controls.tap,
            h.trainer.sec.controls.swing,
            h.trainer.sec.controls.mute,
          ],
        },
        {
          icon: '🙈',
          heading: h.trainer.sec.blind.heading,
          items: [h.trainer.sec.blind.desc],
        },
        {
          icon: '🎙',
          heading: h.trainer.sec.mic.heading,
          items: [
            h.trainer.sec.mic[1],
            h.trainer.sec.mic[2],
          ],
        },
      ],
    },

    masters: {
      title: h.masters.title,
      sections: [
        {
          icon: '🧘',
          heading: h.masters.sec.what.heading,
          items: [h.masters.sec.what.desc],
        },
        {
          icon: '🎯',
          heading: h.masters.sec.list.heading,
          items: [
            h.masters.sec.list.A,
            h.masters.sec.list.B,
            h.masters.sec.list.C,
            h.masters.sec.list.D,
            h.masters.sec.list.E,
          ],
          note: h.masters.sec.list.note,
        },
        {
          icon: '⭐',
          heading: h.masters.sec.difficulty.heading,
          items: [h.masters.sec.difficulty.desc],
        },
        {
          icon: '🔮',
          heading: h.masters.sec.locked.heading,
          items: [h.masters.sec.locked.desc],
        },
      ],
    },

    calibration: {
      title: h.calibration.title,
      sections: [
        {
          icon: '❓',
          heading: h.calibration.sec.why.heading,
          items: [h.calibration.sec.why.desc],
        },
        {
          icon: '🔧',
          heading: h.calibration.sec.manual.heading,
          items: [
            h.calibration.sec.manual[1],
            h.calibration.sec.manual[2],
            h.calibration.sec.manual[3],
            h.calibration.sec.manual[4],
          ],
          note: h.calibration.sec.manual.note,
        },
        {
          icon: '🤖',
          heading: h.calibration.sec.auto.heading,
          items: [
            h.calibration.sec.auto[1],
            h.calibration.sec.auto[2],
            h.calibration.sec.auto[3],
          ],
          note: h.calibration.sec.auto.note,
        },
      ],
    },

    records: {
      title: h.records.title,
      sections: [
        {
          icon: '📈',
          heading: h.records.sec.justGraph.heading,
          items: [h.records.sec.justGraph.desc],
        },
        {
          icon: '🗺',
          heading: h.records.sec.heatmap.heading,
          items: [h.records.sec.heatmap.desc],
        },
        {
          icon: '🏆',
          heading: h.records.sec.masterStats.heading,
          items: [h.records.sec.masterStats.desc],
        },
        {
          icon: '🧭',
          heading: h.records.sec.bias.heading,
          items: [
            h.records.sec.bias.early,
            h.records.sec.bias.late,
            h.records.sec.bias.balanced,
          ],
        },
        {
          icon: '🗑',
          heading: h.records.sec.clear.heading,
          items: [h.records.sec.clear.desc],
          note: h.records.sec.clear.warn,
        },
      ],
    },
  };
}

// ─── Main component ────────────────────────────────────────────────────────
export default function HelpModal() {
  const { t } = useTranslation();
  const { helpModalOpen, helpContext, closeHelp, language } = useAppStore();

  // Pick translation object directly based on language state
  const tr = language === 'ja' ? ja : en;
  const pages = buildPages(tr as any);
  const h = (tr.help as Record<string, any>);

  // Map route context → page key
  const pageKey =
    helpContext === 'masters' ? 'masters' :
    helpContext === 'calibration' ? 'calibration' :
    helpContext === 'records' ? 'records' :
    'trainer';

  const page = pages[pageKey];

  return (
    <AnimatePresence>
      {helpModalOpen && (
        <motion.div
          className={styles.overlay}
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          transition={{ duration: 0.2 }}
          onClick={closeHelp}
        >
          <motion.div
            className={styles.modal}
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-modal-title"
          >
            {/* Header */}
            <div className={styles.header}>
              <span id="help-modal-title" className={styles.title}>
                {page.title}
              </span>
              <button
                className={styles.closeBtn}
                onClick={closeHelp}
                aria-label={t('common.close')}
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className={styles.body}>
              {page.sections.map((sec, i) => (
                <div key={i} className={styles.section}>
                  <div className={styles.sectionTitle}>
                    <span className={styles.sectionIcon}>{sec.icon}</span>
                    {sec.heading}
                  </div>
                  <ul className={styles.itemList}>
                    {sec.items.map((item, j) => (
                      <li key={j} className={styles.item}>{item}</li>
                    ))}
                  </ul>
                  {sec.note && (
                    <div className={styles.note}>{sec.note}</div>
                  )}
                </div>
              ))}

              {/* Judgment badge legend — trainer page only */}
              {pageKey === 'trainer' && (
                <div className={styles.section}>
                  <div className={styles.sectionTitle}>
                    <span className={styles.sectionIcon}>🏷</span>
                    {h.trainer.sec.legend.heading}
                  </div>
                  <div className={styles.badgeRow}>
                    <Badge kind="just"  label={h.trainer.sec.legend.just} />
                    <Badge kind="early" label={h.trainer.sec.legend.early} />
                    <Badge kind="late"  label={h.trainer.sec.legend.late} />
                    <Badge kind="miss"  label={h.trainer.sec.legend.miss} />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
