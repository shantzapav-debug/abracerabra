import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import SiteCursor from './SiteCursor';
import SiteIntro from './SiteIntro';
import { useLanguage } from '../context/LanguageContext';
import { funnelEventForPath, trackFunnel } from '../track';

const LANGS = [
  { code: 'en', title: 'English' },
  { code: 'ja', title: '日本語' },
  { code: 'fr', title: 'Français' },
  { code: 'ar', title: 'العربية' },
];

function FunnelBeacon() {
  const { pathname } = useLocation();

  useEffect(() => {
    const name = funnelEventForPath(pathname);
    if (!name) return;
    const product = pathname.startsWith('/product/') ? pathname.split('/')[2] : '';
    trackFunnel(name, { path: pathname, product });
  }, [pathname]);

  return null;
}

export default function Layout() {
  const { t, lang, setLang } = useLanguage();

  return (
    <>
      <SiteIntro />
      <SiteCursor />
      <div className="top-banner" role="status">
        <span className="banner-note">{t('banner')}</span>
        <div className="lang-toggle" role="group" aria-label="Language">
          {LANGS.map((item) => (
            <button
              key={item.code}
              type="button"
              className={`lang-btn${lang === item.code ? ' active' : ''}`}
              title={item.title}
              onClick={() => setLang(item.code)}
            >
              {item.code.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <Header />
      <FunnelBeacon />
      <main className="app-main">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
