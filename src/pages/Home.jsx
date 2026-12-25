import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCatalog } from '../context/CatalogContext';
import { useMagnetic } from '../hooks/useMagnetic';
import { FACILITY_MEDIA, FACILITY_PHOTOS } from '../data/facilityMedia';

const HERO_VIDEOS = [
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
  { num: '01', titleKey: 'home.chapter.grind', bodyKey: 'cat.band.grinding', photo: 'grinding-white-rings' },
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

function splitChars(text) {
  return String(text || '')
    .split(/(\s+)/)
    .map((chunk, wordIndex) => {
      if (/^\s+$/.test(chunk)) {
        return (
          <span className="char-space" key={`sp-${wordIndex}`}>
            {'\u00A0'}
          </span>
        );
      }
      return (
        <span className="char-word" key={`w-${wordIndex}`}>
          {chunk.split('').map((char, charIndex) => (
            <span className="char" key={`${charIndex}`}>
              <span className="char-inner">{char}</span>
            </span>
          ))}
        </span>
      );
    });
}

function MagneticLink({ to, className, children }) {
  const ref = useRef(null);
  useMagnetic(ref, 22);
  return (
    <span ref={ref} className="magnetic-wrap">
      <Link to={to} className={`magnetic ${className || ''}`.trim()}>
        {children}
      </Link>
    </span>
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

function WorkshopReel({ t, reduceMotion }) {
  const sectionRef = useRef(null);
  const frameRef = useRef(null);
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const clip = HERO_VIDEOS[0];

  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    if (!section || !frame || reduceMotion) return undefined;
    let ctx;
    let alive = true;

    (async () => {
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (!alive) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo(
          frame,
          { scale: 0.86, borderRadius: '2.4rem' },
          {
            scale: 1,
            borderRadius: '0.35rem',
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              end: 'center center',
              scrub: 0.55,
            },
          },
        );
      }, section);
    })();

    return () => {
      alive = false;
      ctx?.revert();
    };
  }, [reduceMotion]);

  const toggle = async () => {
    if (reduceMotion) return;
    const node = videoRef.current;
    if (!node) return;
    if (!node.paused) {
      node.pause();
      setPlaying(false);
      return;
    }
    try {
      node.muted = true;
      await node.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <section className="workshop-reel" ref={sectionRef} aria-labelledby="workshop-reel-title">
      <div className="container reel-intro">
        <p className="kicker">{t('home.reel.kicker')}</p>
        <h2 id="workshop-reel-title">{t('home.reel.title')}</h2>
        <p className="reel-lead">{t('home.reel.lead')}</p>
      </div>
      <div className="reel-stage">
        <div className={`reel-frame${playing ? ' is-playing' : ''}`} ref={frameRef}>
          <span className="reel-corner reel-corner-tl" aria-hidden="true" />
          <span className="reel-corner reel-corner-tr" aria-hidden="true" />
          <span className="reel-corner reel-corner-bl" aria-hidden="true" />
          <span className="reel-corner reel-corner-br" aria-hidden="true" />
          <video
            ref={videoRef}
            className="reel-video"
            muted
            playsInline
            loop
            preload="metadata"
            poster={clip.poster}
            src={clip.src}
          />
          {!playing && (
            <button type="button" className="reel-play" onClick={toggle} aria-label={t('home.reel.play')}>
              <span className="reel-play-ring" aria-hidden="true" />
              <span className="reel-play-icon" aria-hidden="true" />
            </button>
          )}
          {playing && (
            <button type="button" className="reel-pause" onClick={toggle} aria-label={t('home.reel.pause')}>
              {t('home.reel.pause')}
            </button>
          )}
          <div className="reel-meta" aria-hidden="true">
            <span>{t('home.reel.tag')}</span>
            <span>01 / 01</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function AssembleStage({ t, reduceMotion, products }) {
  const sectionRef = useRef(null);
  const stackRef = useRef(null);
  const steps = [
    { key: 'blank', labelKey: 'home.assemble.step1', photo: 'press-ceramic-bars' },
    { key: 'grind', labelKey: 'home.assemble.step2', photo: 'grinding-white-rings' },
    { key: 'plate', labelKey: 'home.assemble.step3', photo: 'plating-gold-rings' },
    { key: 'check', labelKey: 'home.assemble.step4', photo: 'inspection-dial-gauge' },
  ];
  const lineup = products
    .filter((product) => product.image && ['grinding-wheel', 'honing-stone', 'cutting-wheel'].includes(product.category))
    .slice(0, 5);

  useEffect(() => {
    const section = sectionRef.current;
    const stack = stackRef.current;
    if (!section || !stack || reduceMotion || window.innerWidth < 981) return undefined;
    if (!lineup.length) return undefined;
    let ctx;
    let alive = true;

    (async () => {
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (!alive) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const cards = gsap.utils.toArray('.assemble-card');
        const labels = gsap.utils.toArray('.assemble-step');
        if (!cards.length) return;
        gsap.set(cards, { autoAlpha: 0, y: 90, rotate: 10, scale: 0.88 });
        gsap.set(cards[0], { autoAlpha: 1, y: 0, rotate: -6, scale: 1, x: -36 });
        gsap.set(labels, { autoAlpha: 0.28 });
        if (labels[0]) gsap.set(labels[0], { autoAlpha: 1 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.round(window.innerHeight * 2.6)}`,
            scrub: 0.75,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        cards.forEach((card, index) => {
          if (index === 0) return;
          const offset = index - (cards.length - 1) / 2;
          tl.to(
            card,
            {
              autoAlpha: 1,
              y: index * 16,
              x: offset * 48,
              rotate: offset * 5,
              scale: 1,
              duration: 1.1,
              ease: 'none',
            },
            index * 0.85,
          );
          if (labels[index]) {
            tl.to(labels, { autoAlpha: 0.28, duration: 0.25 }, index * 0.85);
            tl.to(labels[index], { autoAlpha: 1, duration: 0.25 }, index * 0.85);
          }
        });
      }, section);
      ScrollTrigger.refresh();
    })();

    return () => {
      alive = false;
      ctx?.revert();
    };
  }, [reduceMotion, lineup.length, t]);

  if (!lineup.length) return null;

  return (
    <section className="assemble-pin" ref={sectionRef} aria-labelledby="assemble-title">
      <div className="assemble-sticky">
        <div className="assemble-copy">
          <p className="kicker">{t('home.assemble.kicker')}</p>
          <h2 id="assemble-title">{t('home.assemble.title')}</h2>
          <p className="assemble-lead">{t('home.assemble.lead')}</p>
          <ol className="assemble-steps">
            {steps.map((step, index) => (
              <li className="assemble-step" key={step.key}>
                <span>0{index + 1}</span>
                {t(step.labelKey)}
              </li>
            ))}
          </ol>
        </div>
        <div className="assemble-stage" ref={stackRef}>
          {lineup.map((product, index) => (
            <figure className="assemble-card" key={product.id} style={{ zIndex: index + 1 }}>
              <img src={product.image} alt="" loading="lazy" decoding="async" />
              <figcaption>{product.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function FilmStrip({ t, reduceMotion }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const progressRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return undefined;
    if (reduceMotion || window.innerWidth < 981) return undefined;
    let tween;
    let alive = true;

    (async () => {
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (!alive) return;
      gsap.registerPlugin(ScrollTrigger);
      const distance = () => Math.max(track.scrollWidth - window.innerWidth, 0);
      tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance() * 1.15}`,
          scrub: 0.65,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });
    })();

    return () => {
      alive = false;
      tween?.scrollTrigger?.kill();
      tween?.kill();
    };
  }, [reduceMotion, t]);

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
          <div className="film-progress" aria-hidden="true">
            <span ref={progressRef} />
          </div>
        </div>
        <div className="film-viewport">
          <div className="film-track" ref={trackRef}>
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
      </div>
    </section>
  );
}

export default function Home() {
  const { t } = useLanguage();
  const { company, categories, products, categoryCount, loading } = useCatalog();
  const reduceMotion = useReduceMotion();
  const { pathname } = useLocation();
  const pageRef = useRef(null);
  const brandRef = useRef(null);
  const headlineRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.add('home-cinema');
    return () => document.documentElement.classList.remove('home-cinema');
  }, [pathname]);

  useEffect(() => {
    const bar = document.querySelector('.scroll-progress-bar');
    if (!bar) return undefined;
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [loading]);

  useEffect(() => {
    if (loading || reduceMotion) return undefined;
    const root = pageRef.current;
    if (!root) return undefined;
    let ctx;
    let alive = true;

    (async () => {
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (!alive) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const brandChars = brandRef.current?.querySelectorAll('.char-inner') || [];
        const headChars = headlineRef.current?.querySelectorAll('.char-inner') || [];

        gsap.fromTo(
          brandChars,
          { yPercent: 100 },
          {
            yPercent: 0,
            duration: 0.7,
            ease: 'power3.out',
            stagger: 0.02,
          },
        );

        gsap.fromTo(
          headChars,
          { yPercent: 90 },
          {
            yPercent: 0,
            duration: 0.65,
            ease: 'power3.out',
            stagger: 0.008,
            delay: 0.12,
          },
        );

        gsap.fromTo(
          '.cinema-lead, .cinema-copy .hero-actions, .cinema-scroll',
          { autoAlpha: 0, y: 18 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.55,
            ease: 'power3.out',
            stagger: 0.06,
            delay: 0.2,
          },
        );

        gsap.utils.toArray('.statement-line, .statement-body, .statement-block .kicker').forEach((node) => {
          gsap.fromTo(
            node,
            { autoAlpha: 0, y: 48 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 1,
              ease: 'power3.out',
              scrollTrigger: { trigger: node, start: 'top 85%' },
            },
          );
        });

        gsap.utils.toArray('.chapter').forEach((chapter) => {
          const media = chapter.querySelector('.chapter-media');
          const copy = chapter.querySelectorAll('.chapter-num, h2, p');
          gsap.fromTo(
            media,
            { clipPath: 'inset(18% 18% 18% 18%)', scale: 1.12 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1,
              duration: 1.25,
              ease: 'power3.out',
              scrollTrigger: { trigger: chapter, start: 'top 70%' },
            },
          );
          gsap.fromTo(
            copy,
            { autoAlpha: 0, y: 40 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              stagger: 0.08,
              ease: 'power3.out',
              scrollTrigger: { trigger: chapter, start: 'top 72%' },
            },
          );
        });

        gsap.utils.toArray('.runway-band').forEach((band) => {
          const media = band.querySelector('.runway-media');
          const copy = band.querySelector('.runway-copy');
          const flip = band.classList.contains('is-flip');
          gsap.fromTo(
            media,
            { clipPath: flip ? 'inset(0 0 0 40%)' : 'inset(0 40% 0 0)' },
            {
              clipPath: 'inset(0 0% 0 0)',
              duration: 1.2,
              ease: 'power3.out',
              scrollTrigger: { trigger: band, start: 'top 75%' },
            },
          );
          gsap.fromTo(
            copy,
            { autoAlpha: 0, x: flip ? -40 : 40 },
            {
              autoAlpha: 1,
              x: 0,
              duration: 1,
              ease: 'power3.out',
              scrollTrigger: { trigger: band, start: 'top 75%' },
            },
          );
        });

        gsap.fromTo(
          '.cta-cinema-inner > *',
          { autoAlpha: 0, y: 36 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.cta-cinema', start: 'top 75%' },
          },
        );
      }, root);
    })();

    return () => {
      alive = false;
      ctx?.revert();
    };
  }, [loading, reduceMotion, t]);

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
    <div className="home-cinema-page" ref={pageRef}>
      <div className="scroll-progress" aria-hidden="true">
        <span className="scroll-progress-bar" />
      </div>

      <section className="cinema-hero">
        <HeroStage reduceMotion={reduceMotion} />
        <div className="cinema-copy">
          <p className="cinema-brand" ref={brandRef} aria-label="Abracerabra">
            {splitChars('Abracerabra')}
          </p>
          <h1 ref={headlineRef} aria-label={t('hero.headline')}>
            {splitChars(t('hero.headline'))}
          </h1>
          <p className="cinema-lead">{t('hero.lead')}</p>
          <div className="hero-actions">
            <MagneticLink to="/catalog" className="btn btn-light btn-lg">
              {t('cat.viewProducts')}
            </MagneticLink>
            <MagneticLink to="/rfq-cart" className="btn btn-hero-secondary btn-lg">
              {t('nav.request')}
            </MagneticLink>
          </div>
        </div>
        <div className="cinema-scroll" aria-hidden="true">
          <span>{t('home.scroll')}</span>
        </div>
      </section>

      <section className="statement-section">
        <div className="container">
          <div className="statement-block">
            <p className="kicker">{t('cap.kicker')}</p>
            <h2>
              <span className="statement-line">{t('home.statement.a')}</span>
              <span className="statement-line is-accent">{t('home.statement.b')}</span>
            </h2>
            <p className="statement-body">{t('cap.intro.body')}</p>
          </div>
        </div>
      </section>

      <WorkshopReel t={t} reduceMotion={reduceMotion} />

      <AssembleStage t={t} reduceMotion={reduceMotion} products={products} />

      <section className="chapter-stack" aria-label={t('nav.manufacturing')}>
        {CHAPTERS.map((chapter, index) => (
          <article className={`chapter${index % 2 ? ' is-flip' : ''}`} key={chapter.num}>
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
          </article>
        ))}
      </section>

      <FilmStrip t={t} reduceMotion={reduceMotion} />

      <section className="family-runway" aria-label={t('nav.products')}>
        <div className="container">
          <div className="section-header runway-head">
            <div>
              <p className="kicker">{t('nav.products')}</p>
              <h2>{t('home.solution')}</h2>
            </div>
            <Link to="/catalog" className="link-more">
              {t('cat.view')}
            </Link>
          </div>
        </div>
        {families.map((family, index) => (
          <article className={`runway-band${index % 2 ? ' is-flip' : ''}`} key={family.key}>
            <div className="runway-media">
              {family.sample ? (
                <img src={family.sample.image} alt="" loading="lazy" decoding="async" />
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
          </article>
        ))}
      </section>

      <section className="about-strip">
        <div className="container about-strip-grid">
          <div>
            <p className="kicker">{t('about.title')}</p>
            <h2>{t('company.tagline')}</h2>
          </div>
          <div className="about-strip-copy">
            <p>{t('company.about')}</p>
            <p>{t('company.about.p2')}</p>
            <ul className="about-meta">
              <li>{company?.nature}</li>
              <li>{company?.location}</li>
              <li>
                {t('footer.established')} {company?.established}
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="cta-cinema">
        <div className="container cta-cinema-inner">
          <p className="kicker">{t('cta.kicker')}</p>
          <h2>{t('cta.title')}</h2>
          <p>{t('cta.body')}</p>
          <MagneticLink to="/rfq-cart" className="btn btn-light btn-lg">
            {t('cta.button')}
          </MagneticLink>
        </div>
      </section>
    </div>
  );
}
