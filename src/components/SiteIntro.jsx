import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export default function SiteIntro() {
  const { pathname } = useLocation();
  const [phase, setPhase] = useState(() => {
    if (pathname !== '/') return 'done';
    try {
      if (sessionStorage.getItem('abra-intro') === '1') return 'done';
    } catch {
      /* ignore */
    }
    return 'boot';
  });

  useEffect(() => {
    if (pathname !== '/') {
      setPhase('done');
      return undefined;
    }
    try {
      if (sessionStorage.getItem('abra-intro') === '1') {
        setPhase('done');
        return undefined;
      }
    } catch {
      /* ignore */
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      try {
        sessionStorage.setItem('abra-intro', '1');
      } catch {
        /* ignore */
      }
      setPhase('done');
      return undefined;
    }

    let cancelled = false;
    document.documentElement.classList.add('intro-lock');
    setPhase('boot');

    const mark = window.setTimeout(() => {
      if (!cancelled) setPhase('mark');
    }, 80);
    const exit = window.setTimeout(() => {
      if (!cancelled) setPhase('exit');
    }, 1550);
    const done = window.setTimeout(() => {
      if (cancelled) return;
      try {
        sessionStorage.setItem('abra-intro', '1');
      } catch {
        /* ignore */
      }
      document.documentElement.classList.remove('intro-lock');
      setPhase('done');
    }, 2300);

    return () => {
      cancelled = true;
      window.clearTimeout(mark);
      window.clearTimeout(exit);
      window.clearTimeout(done);
      document.documentElement.classList.remove('intro-lock');
    };
  }, [pathname]);

  if (phase === 'done' || pathname !== '/') return null;

  return (
    <div className={`site-intro is-${phase}`} aria-hidden="true">
      <p className="site-intro-mark">Abracerabra</p>
      <span className="site-intro-line" />
    </div>
  );
}
