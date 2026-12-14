import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const MEDIA = '/media/facility/';

const PHOTOS = [
  { name: 'cylindrical-grinding-ceramic-rod', w: 1200, h: 1600, key: 'mfg.cap.grinding' },
  { name: 'finished-ceramic-rings', w: 1600, h: 1200, key: 'mfg.cap.rings' },
  { name: 'machining-ceramic-pin-chuck', w: 1200, h: 1600, key: 'mfg.cap.pin' },
  { name: 'ceramic-parts-cutting-mat', w: 1200, h: 1600, key: 'mfg.cap.mat' },
  { name: 'ceramic-parts-dark-mesh', w: 1200, h: 1600, key: 'mfg.cap.mesh' },
  { name: 'sintering-furnace-controller', w: 800, h: 865, key: 'mfg.cap.furnace' },
  { name: 'sintering-furnace-touch-panel', w: 1062, h: 1220, key: 'mfg.cap.furnacePanel' },
];

const VIDEOS = [
  { name: 'grinding-ceramic-rod-video', key: 'mfg.cap.videoGrinding' },
  { name: 'sintering-furnace-video', key: 'mfg.cap.videoFurnace' },
];

function Lightbox({ index, onClose, onStep, t }) {
  const closeRef = useRef(null);
  const photo = PHOTOS[index];

  useEffect(() => {
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const rtl = document.documentElement.dir === 'rtl';
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      else if (event.key === 'ArrowRight') onStep(rtl ? -1 : 1);
      else if (event.key === 'ArrowLeft') onStep(rtl ? 1 : -1);
      else if (event.key === 'Tab') {
        const buttons = Array.from(document.querySelectorAll('.lightbox button'));
        if (!buttons.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onStep]);

  const caption = t(photo.key);

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={caption}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button
        ref={closeRef}
        type="button"
        className="lightbox-btn lightbox-close"
        aria-label={t('mfg.lightbox.close')}
        onClick={onClose}
      >
        <span aria-hidden="true">×</span>
      </button>
      <button
        type="button"
        className="lightbox-btn lightbox-prev"
        aria-label={t('mfg.lightbox.prev')}
        onClick={() => onStep(-1)}
      >
        <span aria-hidden="true">‹</span>
      </button>
      <figure className="lightbox-figure">
        <picture>
          <source srcSet={`${MEDIA}${photo.name}.webp`} type="image/webp" />
          <img src={`${MEDIA}${photo.name}.jpg`} alt={caption} width={photo.w} height={photo.h} />
        </picture>
        <figcaption>
          <span>{caption}</span>
          <span className="lightbox-count" dir="ltr">
            {t('mfg.lightbox.count', { current: index + 1, total: PHOTOS.length })}
          </span>
        </figcaption>
      </figure>
      <button
        type="button"
        className="lightbox-btn lightbox-next"
        aria-label={t('mfg.lightbox.next')}
        onClick={() => onStep(1)}
      >
        <span aria-hidden="true">›</span>
      </button>
    </div>
  );
}

export default function Manufacturing() {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState(null);
  const triggerRefs = useRef([]);

  const close = useCallback(() => {
    setOpenIndex((current) => {
      if (current !== null) triggerRefs.current[current]?.focus();
      return null;
    });
  }, []);

  const step = useCallback((delta) => {
    setOpenIndex((current) =>
      current === null ? current : (current + delta + PHOTOS.length) % PHOTOS.length,
    );
  }, []);

  useEffect(() => {
    const previous = document.title;
    document.title = `${t('mfg.title')} | Abracerabra`;
    return () => {
      document.title = previous;
    };
  }, [t]);

  return (
    <>
      <div className="page-head">
        <div className="container">
          <nav className="breadcrumb">
            <Link to="/">{t('nav.home')}</Link>
            <span className="sep">/</span>
            <span>{t('mfg.title')}</span>
          </nav>
          <h1>{t('mfg.title')}</h1>
          <p className="sub">{t('mfg.lead')}</p>
        </div>
      </div>

      <section className="section mfg-section" aria-labelledby="mfg-photos-title">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="kicker">{t('about.title')}</p>
              <h2 id="mfg-photos-title">{t('mfg.photos.title')}</h2>
            </div>
          </div>
          <div className="mfg-grid">
            {PHOTOS.map((photo, index) => {
              const caption = t(photo.key);
              return (
                <figure className="mfg-item" key={photo.name}>
                  <button
                    type="button"
                    className="mfg-thumb"
                    ref={(node) => {
                      triggerRefs.current[index] = node;
                    }}
                    aria-label={`${t('mfg.lightbox.open')}: ${caption}`}
                    onClick={() => setOpenIndex(index)}
                  >
                    <picture>
                      <source srcSet={`${MEDIA}${photo.name}.webp`} type="image/webp" />
                      <img
                        src={`${MEDIA}${photo.name}.jpg`}
                        alt={caption}
                        width={photo.w}
                        height={photo.h}
                        loading={index < 3 ? 'eager' : 'lazy'}
                        decoding="async"
                      />
                    </picture>
                  </button>
                  <figcaption>{caption}</figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section mfg-section mfg-videos" aria-labelledby="mfg-videos-title">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="mfg-videos-title">{t('mfg.videos.title')}</h2>
            </div>
          </div>
          <div className="mfg-video-grid">
            {VIDEOS.map((video) => {
              const caption = t(video.key);
              return (
                <figure className="mfg-video" key={video.name}>
                  <video
                    controls
                    muted
                    playsInline
                    preload="metadata"
                    poster={`${MEDIA}${video.name}-poster.jpg`}
                    aria-label={caption}
                  >
                    <source src={`${MEDIA}${video.name}.mp4`} type="video/mp4" />
                  </video>
                  <figcaption>{caption}</figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section>

      <section className="cta-band mfg-cta">
        <div className="container cta-inner">
          <p className="kicker">{t('cta.kicker')}</p>
          <h2>{t('cta.title')}</h2>
          <p>{t('cta.body')}</p>
          <Link to="/rfq-cart" className="btn btn-light btn-lg">
            {t('cta.button')}
          </Link>
        </div>
      </section>

      {openIndex !== null && (
        <Lightbox index={openIndex} onClose={close} onStep={step} t={t} />
      )}
    </>
  );
}
