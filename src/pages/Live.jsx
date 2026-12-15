import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

const STEPS = [
  'view_home',
  'view_catalog',
  'view_product',
  'view_manufacturing',
  'view_live',
  'view_rfq',
  'add_to_quote',
  'rfq_submit',
];

export default function Live() {
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const previous = document.title;
    document.title = `${t('live.title')} | Abracerabra`;
    return () => {
      document.title = previous;
    };
  }, [t]);

  useEffect(() => {
    let stop = false;
    const load = () => {
      fetch('/api/traffic', { cache: 'no-store' })
        .then((res) => {
          if (!res.ok) throw new Error('traffic');
          return res.json();
        })
        .then((body) => {
          if (stop) return;
          setData(body);
          setFailed(false);
        })
        .catch(() => {
          if (!stop) setFailed(true);
        });
    };
    load();
    const timer = window.setInterval(load, 8000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, []);

  const events = data?.events || {};

  return (
    <div className="page-wrap">
      <div className="page-head">
        <div className="container">
          <p className="kicker">{t('live.kicker')}</p>
          <h1>{t('live.title')}</h1>
          <p className="sub">{t('live.lead')}</p>
        </div>
      </div>
      <section className="section">
        <div className="container">
          <div className="live-status">
            <span className={`live-dot${failed ? ' is-down' : ''}`} aria-hidden="true" />
            <span>{failed ? t('live.paused') : t('live.updating')}</span>
            {data?.updated_at && (
              <time dateTime={data.updated_at}>{new Date(data.updated_at).toLocaleString()}</time>
            )}
          </div>
          <div className="live-grid">
            {STEPS.map((step) => (
              <article className="live-card" key={step}>
                <p>{t(`live.step.${step}`)}</p>
                <strong>{Number(events[step] || 0).toLocaleString()}</strong>
              </article>
            ))}
            <article className="live-card live-card-accent">
              <p>{t('live.quotes')}</p>
              <strong>{Number(data?.leads || 0).toLocaleString()}</strong>
            </article>
          </div>
          <p className="live-note">{t('live.note')}</p>
        </div>
      </section>
    </div>
  );
}
