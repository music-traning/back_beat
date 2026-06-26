import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useTranslation } from '@/i18n/react';
import { useAppStore } from '@/store/useAppStore';
import { getMaster } from '@/engine/masters';
import styles from './Header.module.css';

export default function Header() {
  const { t } = useTranslation();
  const { selectedMasterId, language, setLanguage } = useAppStore();
  const master = getMaster(selectedMasterId);
  const masterColor = master.config.colorPrimary;
  const masterNameKey = master.config.nameKey;
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: t('nav.trainer') },
    { to: '/masters', label: t('nav.masters') },
    { to: '/calibration', label: t('nav.calibration') },
    { to: '/records', label: t('nav.records') },
  ];

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        {/* Logo */}
        <Link to="/" className={styles.logo} onClick={() => setMenuOpen(false)}>
          BACKBEAT
        </Link>

        {/* Desktop Navigation */}
        <nav className={styles.nav} aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Master Badge */}
        <Link to="/masters" className={styles.masterBadge} style={{ textDecoration: 'none' }}>
          <span
            className={styles.masterDot}
            style={{ background: masterColor, boxShadow: `0 0 6px ${masterColor}` }}
          />
          <span className={styles.masterName}>{t(masterNameKey as Parameters<typeof t>[0])}</span>
        </Link>

        {/* Language Toggle */}
        <div className={styles.langToggle}>
          <button
            className={`${styles.langBtn} ${language === 'ja' ? styles.langBtnActive : ''}`}
            onClick={() => setLanguage('ja')}
            aria-pressed={language === 'ja'}
          >
            JA
          </button>
          <button
            className={`${styles.langBtn} ${language === 'en' ? styles.langBtnActive : ''}`}
            onClick={() => setLanguage('en')}
            aria-pressed={language === 'en'}
          >
            EN
          </button>
        </div>

        {/* Hamburger (mobile) */}
        <button
          className={`${styles.hamburger} ${menuOpen ? styles.hamburgerOpen : ''}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      <div className={`${styles.mobileMenu} ${menuOpen ? styles.mobileMenuOpen : ''}`}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `${styles.navLink} ${styles.mobileNavLink} ${isActive ? styles.navLinkActive : ''}`
            }
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </NavLink>
        ))}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 8 }}>
          <button
            className={`${styles.langBtn} ${language === 'ja' ? styles.langBtnActive : ''}`}
            onClick={() => { setLanguage('ja'); setMenuOpen(false); }}
          >
            JA
          </button>
          <button
            className={`${styles.langBtn} ${language === 'en' ? styles.langBtnActive : ''}`}
            onClick={() => { setLanguage('en'); setMenuOpen(false); }}
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
}
