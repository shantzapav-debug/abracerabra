import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  const [params, setParams] = useSearchParams();
  const token = params.get('t') || '';
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');
  const [sending, setSending] = useState(false);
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
    const finish = (next) => {
      if (stop) return;
      setSession(next);
      setReady(true);
    };
    if (token) {
      fetch('/api/live-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error('link');
          return res.json();
        })
        .then((body) => {
          setParams({}, { replace: true });
          finish(body.email || 'owner');
        })
        .catch(() => {
          setParams({}, { replace: true });
          setNotice(t('live.link.invalid'));
          finish(null);
        });
      return () => {
        stop = true;
      };
    }
    fetch('/api/live-session', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((body) => finish(body?.email || null))
      .catch(() => finish(null));
    return () => {
      stop = true;
    };
  }, [token, setParams, t]);

  useEffect(() => {
    if (!session) return undefined;
    let stop = false;
    const load = () => {
      fetch('/api/traffic', { cache: 'no-store' })
        .then((res) => {
          if (res.status === 401) {
            setSession(null);
            throw new Error('auth');
          }
          if (!res.ok) throw new Error('traffic');
          return res.json();
        })
        .then((body) => {
          if (stop) return;
          setData(body);
          setFailed(false);
        })
        .catch((error) => {
          if (stop || error.message === 'auth') return;
          setFailed(true);
        });
    };
    load();
    const timer = window.setInterval(load, 8000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [session]);

  const requestLink = (event) => {
    event.preventDefault();
    setSending(true);
    setNotice('');
    fetch('/api/live-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
      .then((res) => {
        if (!res.ok) throw new Error('send');
        setNotice(t('live.sent'));
      })
      .catch(() => setNotice(t('live.send.failed')))
      .finally(() => setSending(false));
  };

  const signOut = () => {
    fetch('/api/live-session', { method: 'DELETE' }).finally(() => {
      setSession(null);
      setData(null);
    });
  };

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
          {!ready && <p className="live-note">{t('live.checking')}</p>}
          {ready && !session && (
            <form className="live-gate" onSubmit={requestLink}>
              <label htmlFor="live-email">{t('live.email')}</label>
              <input
                id="live-email"
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <button className="btn btn-primary" type="submit" disabled={sending}>
                {sending ? t('live.sending') : t('live.send')}
              </button>
              {notice && <p className="live-note">{notice}</p>}
            </form>
          )}
          {ready && session && (
            <>
              <div className="live-status">
                <span className={`live-dot${failed ? ' is-down' : ''}`} aria-hidden="true" />
                <span>{failed ? t('live.paused') : t('live.updating')}</span>
                <button type="button" className="live-signout" onClick={signOut}>
                  {t('live.signout')}
                </button>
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
            </>
          )}
        </div>
      </section>
    </div>
  );
}
