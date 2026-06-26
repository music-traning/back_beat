import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { getMaster } from '@/engine/masters';
import i18n from '@/i18n/index';
import Header from '@/components/layout/Header';
import HelpButton from '@/components/layout/HelpButton';
import HelpModal from '@/components/help/HelpModal';
import TrainerPage from '@/pages/TrainerPage';
import MasterSelectPage from '@/pages/MasterSelectPage';
import CalibrationPage from '@/pages/CalibrationPage';
import RecordsPage from '@/pages/RecordsPage';

function AppContent() {
  const { selectedMasterId, language } = useAppStore();
  const location = useLocation();

  // Apply master CSS vars to document root whenever master changes
  useEffect(() => {
    const master = getMaster(selectedMasterId);
    const vars = master.getCSSVars();
    const root = document.documentElement;
    Object.entries(vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [selectedMasterId]);

  // Sync i18n language with store
  useEffect(() => {
    i18n.changeLanguage(language);
  }, [language]);

  // Determine help context from current route
  const getHelpContext = (): string => {
    if (location.pathname.startsWith('/masters')) return 'masters';
    if (location.pathname.startsWith('/calibration')) return 'calibration';
    if (location.pathname.startsWith('/records')) return 'records';
    return 'trainer';
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg-primary)',
      }}
    >
      <Header />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/" element={<TrainerPage />} />
          <Route path="/masters" element={<MasterSelectPage />} />
          <Route path="/calibration" element={<CalibrationPage />} />
          <Route path="/records" element={<RecordsPage />} />
          {/* Catch-all redirect */}
          <Route path="*" element={<TrainerPage />} />
        </Routes>
      </main>
      <footer
        style={{
          textAlign: 'center',
          padding: '12px 16px',
          fontSize: '0.7rem',
          fontFamily: 'var(--font-display)',
          letterSpacing: '0.08em',
          color: 'var(--text-dim)',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <a
          href="https://note.com/jazzy_begin"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: 'inherit',
            textDecoration: 'none',
            transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--master-color, #00bfff)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '')}
        >
          🄫2026 buro
        </a>
      </footer>
      <HelpButton getContext={getHelpContext} />
      <HelpModal />
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;
