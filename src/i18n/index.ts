// ============================================================
// src/i18n/index.ts
// i18next initialization for BackBeat Trainer
// Uses i18next core (pure JS) + our own React wrapper (@/i18n/react)
// ============================================================

import i18n from 'i18next';
import { initReactI18next } from './react';
import { ja } from './ja';
import { en } from './en';

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      ja: { translation: ja },
      en: { translation: en },
    },
    lng: 'ja',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    ns: ['translation'],
    defaultNS: 'translation',
  });
}

export default i18n;
