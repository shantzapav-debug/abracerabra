import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCatalog } from '../context/CatalogContext';
import ProductCard from '../components/ProductCard';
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

function Reveal({ className, children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setShown(true);
      observer.disconnect();
    }, { threshold: 0.28 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`${className}${shown ? ' is-in' : ''}`}>
      {children}
    </div>
  );
}

const FAMILIES = [
  { key: 'grinding', ids: ['grinding-wheel'], titleKey: null, blurbKey: 'cat.band.grinding' },
  { key: 'honing', ids: ['honing-stone', 'honing-stick'], titleKey: 'cat.group.honing', blurbKey: 'cat.band.honing' },
  { key: 'cutting', ids: ['cutting-wheel', 'cutting-disc'], titleKey: 'cat.group.cutting', blurbKey: 'cat.band.cutting' },
  { key: 'specialties', ids: ['specialties'], titleKey: null, blurbKey: 'cat.band.specialties' },
];

const CAPABILITIES = [
  'company.capability.sic',
  'company.capability.alumina',
  'company.capability.zirconia',
  'company.capability.export',
];

const MARKS = [
  'home.mark.sic',
  'home.mark.alumina',
  'home.mark.zirconia',
  'home.mark.sinter',
  'home.mark.grind',
  'home.mark.plate',
  'home.mark.city',
];

function HeroBackground({ reduceMotion }) {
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

  if (reduceMotion) {
    return (
      <div className="hero-media" aria-hidden="true">
        <img className="hero-video" src={clip.poster} alt="" />
      </div>
    );
  }

  return (
    <div className="hero-media" aria-hidden="true">
      <video
        key={clip.src}
        ref={videoRef}
        className="hero-video"
        autoPlay
        muted
        playsInline
        preload="metadata"
        poster={clip.poster}
        src={clip.src}
        onEnded={() => setIndex((current) => (current + 1) % HERO_VIDEOS.length)}
      />
    </div>
  );
}

export default function Home() {
  const { t } = useLanguage();
  const { company, categories, products, categoryCount, loading } = useCatalog();
  const featured = products.slice(0, 4);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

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
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="hero-eyebrow">{t('hero.eyebrow')}</p>
          <h1>{t('hero.headline')}</h1>
          <p className="hero-lead">{t('hero.lead')}</p>
          <div className="hero-actions">
            <Link to="/catalog" className="btn btn-light btn-lg">
              {t('cat.viewProducts')}
            </Link>
            <Link to="/rfq-cart" className="btn btn-hero-secondary btn-lg">
              {t('nav.request')}
            </Link>
          </div>
        </div>
        <HeroBackground reduceMotion={reduceMotion} />
      </section>

      <div className="material-marquee" aria-hidden="true">
        <div className={`material-track${reduceMotion ? ' is-still' : ''}`}>
          {[0, 1].map((copy) => (
            <p key={copy}>
              {MARKS.map((key) => (
                <span key={`${copy}-${key}`}>{t(key)}</span>
              ))}
            </p>
          ))}
        </div>
      </div>

      <section className="section intro-section">
        <div className="container">
          <Reveal className="intro-grid">
            <div className="intro-title">
              <p className="kicker">{t('cap.kicker')}</p>
              <h2>{t('home.solution')}</h2>
            </div>
            <p className="intro-copy">{t('cap.intro.body')}</p>
          </Reveal>
        </div>
      </section>

      <section className="family-section" aria-label={t('nav.products')}>
        <div className="container">
          <Reveal className="family-grid reveal-photos">
            {families.map((family) => (
              <article className="family-card" key={family.key}>
                {family.sample ? (
                  <img src={family.sample.image} alt="" />
                ) : (
                  <div className="placeholder" />
                )}
                <div className="family-card-body">
                  <h2>{family.titleKey ? t(family.titleKey) : family.cats[0].name}</h2>
                  <p>{t(family.blurbKey)}</p>
                  <div className="family-links">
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
              </article>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section mfg-section" aria-labelledby="home-workshop-title">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="kicker">{t('nav.manufacturing')}</p>
              <h2 id="home-workshop-title">{t('mfg.photos.title')}</h2>
            </div>
            <Link to="/manufacturing" className="link-more">{t('mfg.seeAll')}</Link>
          </div>
          <div className="studio-reel">
            {FACILITY_PHOTOS.map((photo, index) => (
              <figure className="studio-frame" key={photo.name}>
                <Link to="/manufacturing" className="studio-shot">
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
                  <span className="studio-index">{String(index + 1).padStart(2, '0')}</span>
                </Link>
                <figcaption>{t(photo.key)}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section about-section">
        <div className="container">
          <div className="about-layout">
            <div>
              <p className="kicker">{t('about.title')}</p>
              <h2>{t('company.tagline')}</h2>
            </div>
            <div className="about-copy">
              <p>{t('company.about')}</p>
              <p>{t('company.about.p2')}</p>
              <div className="meta-pills">
                <span className="pill">{company?.nature}</span>
                <span className="pill">{company?.location}</span>
                <span className="pill">{t('footer.established')} {company?.established}</span>
              </div>
            </div>
          </div>
          <div className="cap-grid">
            {CAPABILITIES.map((key) => (
              <div className="cap-tile" key={key}>
                <h3>{t(key)}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section featured-section">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="kicker">{t('nav.catalog')}</p>
              <h2>{t('feat.title')}</h2>
              <p>{t('feat.sub')}</p>
            </div>
            <Link to="/catalog" className="link-more">
              {t('cat.view')}
            </Link>
          </div>
          <Reveal className="product-grid reveal-photos">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </Reveal>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-inner">
          <p className="kicker">{t('cta.kicker')}</p>
          <h2>{t('cta.title')}</h2>
          <p>{t('cta.body')}</p>
          <p className="cta-meta">
            {company?.location} · {t('footer.established')} {company?.established}
          </p>
          <Link to="/rfq-cart" className="btn btn-light btn-lg">
            {t('cta.button')}
          </Link>
        </div>
      </section>
    </>
  );
}
