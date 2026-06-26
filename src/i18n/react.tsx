/**
 * Lightweight React hooks wrapper for i18next.
 * Replaces react-i18next to avoid Rollup ESM bundling issues.
 *
 * Usage: import { useTranslation, initReactI18next, I18nextProvider } from '@/i18n/react'
 */
import { useState, useEffect, useCallback, createContext, useContext, type ReactNode } from 'react';
import type i18next from 'i18next';

// ── Context ──────────────────────────────────────────────────────────────────
type I18nInstance = typeof i18next;
const I18nContext = createContext<I18nInstance | null>(null);

export function I18nextProvider({
  i18n,
  children,
}: {
  i18n: I18nInstance;
  children: ReactNode;
}) {
  // Trigger re-render when language changes
  const [, setTick] = useState(0);
  useEffect(() => {
    const handler = () => setTick((t) => t + 1);
    i18n.on('languageChanged', handler);
    i18n.on('loaded', handler);
    return () => {
      i18n.off('languageChanged', handler);
      i18n.off('loaded', handler);
    };
  }, [i18n]);

  return <I18nContext.Provider value={i18n}>{children}</I18nContext.Provider>;
}

// ── initReactI18next stub (no-op plugin for i18next.use()) ────────────────────
export const initReactI18next = {
  type: '3rdParty' as const,
  init() {},
};

// ── useTranslation hook ───────────────────────────────────────────────────────
export type TFunction = (key: string, options?: Record<string, unknown>) => string;

export function useTranslation() {
  const i18n = useContext(I18nContext);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!i18n) return;
    const handler = () => setTick((t) => t + 1);
    i18n.on('languageChanged', handler);
    return () => i18n.off('languageChanged', handler);
  }, [i18n]);

  const t = useCallback<TFunction>(
    (key, options) => {
      if (!i18n) return key;
      try {
        const result = i18n.t(key, options as Record<string, unknown> & { defaultValue?: string });
        return typeof result === 'string' ? result : key;
      } catch {
        return key;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n, i18n?.language]
  );

  return { t, i18n: i18n!, ready: !!i18n };
}
