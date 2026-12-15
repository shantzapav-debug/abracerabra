import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCatalog } from '../context/CatalogContext';
import { FACILITY_MEDIA, FACILITY_PHOTOS } from '../data/facilityMedia';

const HERO_VIDEOS = [
  {
    src: '/media/facility/grinding-ceramic-rod-video.mp4',
    poster: '/media/facility/grinding-ceramic-rod-video-poster.jpg',
  },
  {
    src: '/media/facility/sintering-furnace-video.mp4',
    poster: '/media/facility/sintering-furnace-video-poster.jpg',
  },
];

const FAMILIES = [
  { key: 'grinding', ids: ['grinding-wheel'], titleKey: null, blurbKey: 'cat.band.grinding' },
  { key: 'honing', ids: ['honing-stone', 'honing-stick'], titleKey: 'cat.group.honing', blurbKey: 'cat.band.honing' },
  { key: 'cutting', ids: ['cutting-wheel', 'cutting-disc'], titleKey: 'cat.group.cutting', blurbKey: 'cat.band.cutting' },
  { key: 'specialties', ids: ['specialties'], titleKey: null, blurbKey: 'cat.band.specialties' },
];

const CHAPTERS = [
  { num: '01', titleKey: 'home.chapter.grind', bodyKey: 'cat.band.grinding', photo: 'cylindrical-grinding-ceramic-rod' },
  { num: '02', titleKey: 'home.chapter.sinter', bodyKey: 'home.chapter.sinter.body', photo: 'sintering-furnace-touch-panel' },
  { num: '03', titleKey: 'home.chapter.plate', bodyKey: 'home.chapter.plate.body', photo: 'plating-gold-bath' },
  { num: '04', titleKey: 'home.chapter.inspect', bodyKey: 'home.chapter.inspect.body', photo: 'inspection-bench' },
];

function useReduceMotion() {
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);
  return reduceMotion;
}

function Reveal({ className = '', children, as: Tag = 'div' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { threshold: 0.18, rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`reveal${shown ? ' is-in' : ''}${className ? ` ${className}` : ''}`}>
      {children}
    </Tag>
  );
}

function HeroStage({ reduceMotion }) {
  const videoRef = useRef(null);
  const [index, setIndex] = useState(0);
  const clip = HERO_VIDEOS[index];

  useEffect(() => {
    if (reduceMotion) return undefined;
    const node = videoRef.current;
    if (!node) return undefined;
    node.muted = true;
    const play = node.play();
    if (play) play.catch(() => {});
    return undefined;
  }, [index, reduceMotion]);

  return (
    <div className="cinema-stage" aria-hidden="true">
      {reduceMotion ? (
        <img className="cinema-media" src={clip.poster} alt="" />
      ) : (
        <video
          key={clip.src}
          ref={videoRef}
          className="cinema-media"
          autoPlay
          muted
          playsInline
          preload="metadata"
          poster={clip.poster}
          src={clip.src}
          onEnded={() => setIndex((current) => (current + 1) % HERO_VIDEOS.length)}
        />
      )}
      <div className="cinema-veil" />
      <div className="cinema-grain" />
    </div>
  );
}

function FilmStrip({ t, reduceMotion }) {
  const railRef = useRef(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    if (reduceMotion) return undefined;
    const rail = railRef.current;
    const section = sectionRef.current;
    if (!rail || !section) return undefined;

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const travel = Math.max(section.offsetHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(-rect.top / travel, 0), 1);
      const max = rail.scrollWidth - rail.clientWidth;
      rail.scrollLeft = progress * max;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduceMotion]);

  return (
    <section className="film-pin" ref={sectionRef} aria-labelledby="home-workshop-title">
      <div className="film-sticky">
        <div className="film-head">
          <p className="kicker">{t('nav.manufacturing')}</p>
          <div className="film-head-row">
            <h2 id="home-workshop-title">{t('mfg.photos.title')}</h2>
            <Link to="/manufacturing" className="link-more">
              {t('mfg.seeAll')}
            </Link>
          </div>
        </div>
        <div className="film-rail" ref={railRef}>
          {FACILITY_PHOTOS.map((photo, index) => (
            <figure className="film-frame" key={photo.name}>
              <Link to="/manufacturing" className="film-shot">
                <picture>
                  <source srcSet={`${FACILITY_MEDIA}${photo.name}.webp`} type="image/webp" />
                  <img
                    src={`${FACILITY_MEDIA}${photo.name}.jpg`}
                    alt={t(photo.key)}
                    width={photo.w}
                    height={photo.h}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <span className="film-index">{String(index + 1).padStart(2, '0')}</span>
              </Link>
              <figcaption>{t(photo.key)}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { t } = useLanguage();
  const { company, categories, products, categoryCount, loading } = useCatalog();
  const reduceMotion = useReduceMotion();
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.classList.add('home-cinema');
    return () => document.documentElement.classList.remove('home-cinema');
  }, [pathname]);

  if (loading) return <div className="loading">{t('loading')}</div>;

  const families = FAMILIES.map((family) => {
    const cats = family.ids
      .map((id) => categories.find((category) => category.id === id))
      .filter(Boolean);
    if (!cats.length) return null;
    const sample = products.find((product) => family.ids.includes(product.category) && product.image);
    return { ...family, cats, sample };
  }).filter(Boolean);

  return (
    <div className="home-cinema-page">
      <section className="cinema-hero">
        <HeroStage reduceMotion={reduceMotion} />
        <div className="cinema-copy">
          <p className="cinema-brand">Abracerabra</p>
          <h1>{t('hero.headline')}</h1>
          <p className="cinema-lead">{t('hero.lead')}</p>
          <div className="hero-actions">
            <Link to="/catalog" className="btn btn-light btn-lg">
              {t('cat.viewProducts')}
            </Link>
            <Link to="/rfq-cart" className="btn btn-hero-secondary btn-lg">
              {t('nav.request')}
            </Link>
          </div>
        </div>
        <div className="cinema-scroll" aria-hidden="true">
          <span>{t('home.scroll')}</span>
        </div>
      </section>

      <section className="statement-section">
        <div className="container">
          <Reveal className="statement-block">
            <p className="kicker">{t('cap.kicker')}</p>
            <h2>
              <span className="statement-line">{t('home.statement.a')}</span>
              <span className="statement-line is-accent">{t('home.statement.b')}</span>
            </h2>
            <p className="statement-body">{t('cap.intro.body')}</p>
          </Reveal>
        </div>
      </section>

      <section className="chapter-stack" aria-label={t('nav.manufacturing')}>
        {CHAPTERS.map((chapter, index) => (
          <Reveal className={`chapter${index % 2 ? ' is-flip' : ''}`} key={chapter.num} as="article">
            <div className="chapter-copy">
              <span className="chapter-num">{chapter.num}</span>
              <h2>{t(chapter.titleKey)}</h2>
              <p>{t(chapter.bodyKey)}</p>
            </div>
            <div className="chapter-media">
              <picture>
                <source srcSet={`${FACILITY_MEDIA}${chapter.photo}.webp`} type="image/webp" />
                <img
                  src={`${FACILITY_MEDIA}${chapter.photo}.jpg`}
                  alt=""
                  width={1600}
                  height={1066}
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </div>
          </Reveal>
        ))}
      </section>

      <FilmStrip t={t} reduceMotion={reduceMotion} />

      <section className="family-runway" aria-label={t('nav.products')}>
        <div className="container">
          <Reveal className="section-header runway-head">
            <div>
              <p className="kicker">{t('nav.products')}</p>
              <h2>{t('home.solution')}</h2>
            </div>
            <Link to="/catalog" className="link-more">
              {t('cat.view')}
            </Link>
          </Reveal>
        </div>
        {families.map((family, index) => (
          <Reveal
            className={`runway-band${index % 2 ? ' is-flip' : ''}`}
            key={family.key}
            as="article"
          >
            <div className="runway-media">
              {family.sample ? (
                <img src={family.sample.image} alt="" />
              ) : (
                <div className="placeholder" />
              )}
            </div>
            <div className="runway-copy">
              <h2>{family.titleKey ? t(family.titleKey) : family.cats[0].name}</h2>
              <p>{t(family.blurbKey)}</p>
              <div className="runway-links">
                {family.cats.map((category) => (
                  <Link key={category.id} to={`/category/${category.id}`}>
                    {category.name}
                    <span>{categoryCount(category.id)}</span>
                  </Link>
                ))}
              </div>
              <Link to={`/category/${family.cats[0].id}`} className="link-more">
                {t('cat.viewProducts')}
              </Link>
            </div>
          </Reveal>
        ))}
      </section>

      <section className="about-strip">
        <div className="container about-strip-grid">
          <Reveal>
            <p className="kicker">{t('about.title')}</p>
            <h2>{t('company.tagline')}</h2>
          </Reveal>
          <Reveal className="about-strip-copy">
            <p>{t('company.about')}</p>
            <p>{t('company.about.p2')}</p>
            <ul className="about-meta">
              <li>{company?.nature}</li>
              <li>{company?.location}</li>
              <li>
                {t('footer.established')} {company?.established}
              </li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="cta-cinema">
        <div className="container cta-cinema-inner">
          <Reveal>
            <p className="kicker">{t('cta.kicker')}</p>
            <h2>{t('cta.title')}</h2>
            <p>{t('cta.body')}</p>
            <Link to="/rfq-cart" className="btn btn-light btn-lg">
              {t('cta.button')}
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
