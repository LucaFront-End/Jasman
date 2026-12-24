import { useEffect, useRef, useState } from 'react';
import { heroContent } from '../data/content';
import { C, F, useCountUp } from '../hooks/useAnimations';
import { MapPin, ArrowRight, ChevronDown } from 'lucide-react';

function HeroStat({ number, suffix, label, delay }) {
  const { ref, count } = useCountUp(number, 2200);
  return (
    <div ref={ref} style={{ textAlign: 'center', opacity: 0, animation: `heroFadeUp 0.7s ${delay}s cubic-bezier(0.16,1,0.3,1) forwards` }}>
      <div style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.6rem)', fontFamily: F.heading, fontWeight: 800, color: C.white, letterSpacing: '-0.02em' }}>{count}{suffix}</div>
      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 6, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
    </div>
  );
}

export default function Hero() {
  const [loaded, setLoaded] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    setTimeout(() => setLoaded(true), 300);
    const v = videoRef.current;
    if (v) {
      v.muted = true;
      v.play().catch(() => {});
    }
  }, []);

  // Scroll parallax for video
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const fn = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const parallaxOffset = Math.min(scrollY * 0.25, 180);

  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 640 : false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <section className="jasman-hero-section" style={{
      position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden', background: '#0a0c14',
      padding: isMobile ? '80px 12px 60px' : '0',
    }}>
      {/* Poster image (fallback while video loads) */}
      <img
        src={heroContent.videoPoster}
        alt="JASMAN | Taller Mecánico Automotriz #1 de México"
        title="JASMAN | Taller Mecánico Automotriz #1 de México"
        data-seo-hero-img="true"
        style={{
          position: 'absolute', inset: '-8%', width: '116%', height: '116%',
          objectFit: 'cover', zIndex: 0,
          opacity: videoReady ? 0 : 1,
          transition: 'opacity 1.2s ease-out',
          transform: `translateY(${parallaxOffset}px)`,
        }}
      />

      {/* Local HTML5 video background */}
      <div style={{
        position: 'absolute', inset: '-8%', zIndex: 0,
        overflow: 'hidden',
        opacity: videoReady ? 1 : 0,
        transition: 'opacity 1.2s ease-out',
        transform: `translateY(${parallaxOffset * 0.6}px)`,
        pointerEvents: 'none',
      }}>
        <video
          ref={videoRef}
          src="/videos/jasman-web.mp4"
          poster={heroContent.videoPoster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => {
            setVideoReady(true);
            videoRef.current?.play().catch(() => {});
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            border: 'none',
          }}
        />
      </div>

      {/* Heavy overlay for legibility — layered gradients */}
      <div className="jasman-hero-overlay" style={{
        position: 'absolute', inset: 0, zIndex: 1,
        background: `
          radial-gradient(ellipse 80% 60% at 50% 40%, rgba(10,12,20,0.45) 0%, rgba(10,12,20,0.8) 100%),
          linear-gradient(180deg, rgba(10,12,20,0.35) 0%, rgba(10,12,20,0.65) 55%, rgba(10,12,20,0.92) 100%)
        `,
      }} />

      {/* Subtle noise texture */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 1,
        opacity: 0.025,
        backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
        backgroundSize: '128px 128px',
        pointerEvents: 'none',
      }} />

      {/* Decorative vertical lines */}
      <div style={{
        position: 'absolute', top: 0, left: '20%', width: 1, height: '100%',
        background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.04) 30%, rgba(255,255,255,0.04) 70%, transparent)',
        zIndex: 1, pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', top: 0, right: '20%', width: 1, height: '100%',
        background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.04) 30%, rgba(255,255,255,0.04) 70%, transparent)',
        zIndex: 1, pointerEvents: 'none',
      }} />

      {/* Glassmorphism card */}
      <div style={{
        position: 'relative', zIndex: 10, width: '100%',
        maxWidth: 780, margin: '0 auto', padding: isMobile ? '0 4px' : '0 24px',
        boxSizing: 'border-box',
      }}>
        <div className="hero-glass" style={{
          background: 'rgba(255,255,255,0.04)',
          backdropFilter: 'blur(40px) saturate(1.5)',
          WebkitBackdropFilter: 'blur(40px) saturate(1.5)',
          borderRadius: isMobile ? 24 : 32,
          padding: isMobile ? '28px 18px 24px' : 'clamp(32px, 5vw, 56px)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
          textAlign: 'center',
          transform: loaded ? 'translateY(0)' : 'translateY(30px)',
          opacity: loaded ? 1 : 0,
          transition: 'transform 1s 0.3s cubic-bezier(0.16,1,0.3,1), opacity 1s 0.3s',
          boxSizing: 'border-box',
        }}>
          {/* Tag */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 16px', borderRadius: 9999,
            background: 'rgba(196,30,36,0.12)', border: '1px solid rgba(196,30,36,0.2)',
            marginBottom: isMobile ? 18 : 28,
            opacity: 0, animation: loaded ? 'heroFadeUp 0.6s 0.6s cubic-bezier(0.16,1,0.3,1) forwards' : 'none',
          }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: C.red, animation: 'pulseGlow 2s infinite' }} />
            <span style={{
              fontFamily: F.heading, fontWeight: 700, fontSize: isMobile ? 10 : 11, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: C.redLight,
            }}>{heroContent.tag}</span>
          </div>

          {/* Title */}
          <h1 style={{
            fontFamily: F.heading, fontWeight: 900, color: C.white,
            fontSize: 'clamp(1.9rem, 5.5vw, 3.8rem)', lineHeight: 1.1,
            letterSpacing: '-0.025em', marginBottom: isMobile ? 14 : 20,
            opacity: 0, animation: loaded ? 'heroFadeUp 0.7s 0.75s cubic-bezier(0.16,1,0.3,1) forwards' : 'none',
          }}>
            {heroContent.title}<br />
            <span style={{
              background: `linear-gradient(135deg, ${C.redLight}, ${C.amber}, ${C.redLight})`,
              backgroundSize: '200% 200%',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              animation: 'gradientShift 4s ease infinite',
            }}>{heroContent.titleHighlight}</span>
          </h1>

          {/* Subtitle */}
          <p style={{
            fontSize: 'clamp(0.9rem, 1.8vw, 1.1rem)',
            color: 'rgba(255,255,255,0.7)', lineHeight: 1.65,
            maxWidth: 520, margin: isMobile ? '0 auto 24px' : '0 auto 36px', fontWeight: 300,
            opacity: 0, animation: loaded ? 'heroFadeUp 0.7s 0.9s cubic-bezier(0.16,1,0.3,1) forwards' : 'none',
          }}>{heroContent.subtitle}</p>

          {/* CTAs */}
          <div style={{
            display: 'flex', gap: 12, justifyContent: 'center',
            flexDirection: isMobile ? 'column' : 'row',
            marginBottom: isMobile ? 26 : 40,
            opacity: 0, animation: loaded ? 'heroFadeUp 0.7s 1.05s cubic-bezier(0.16,1,0.3,1) forwards' : 'none',
          }}>
            <a href="#cta" className="glow-btn" style={{
              width: isMobile ? '100%' : 'auto',
              padding: '16px 32px', borderRadius: 16, color: C.white,
              fontFamily: F.heading, fontWeight: 800, fontSize: 15,
              background: `linear-gradient(135deg, ${C.red}, ${C.redLight})`,
              boxShadow: '0 8px 32px rgba(196,30,36,0.4)',
              transition: 'all 0.3s', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              textDecoration: 'none', boxSizing: 'border-box',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 14px 44px rgba(196,30,36,0.5)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(196,30,36,0.4)'; }}
            >
              {heroContent.ctaPrimary}
              <ArrowRight size={16} />
            </a>
            <a href="#locations" style={{
              width: isMobile ? '100%' : 'auto',
              padding: '16px 32px', borderRadius: 16, color: C.white,
              fontFamily: F.heading, fontWeight: 700, fontSize: 15,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.15)',
              backdropFilter: 'blur(8px)', transition: 'all 0.3s',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              textDecoration: 'none', boxSizing: 'border-box',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}
            >
              <MapPin size={16} />
              {heroContent.ctaSecondary}
            </a>
          </div>

          {/* Stats */}
          <div style={{
            borderTop: '1px solid rgba(255,255,255,0.08)',
            paddingTop: isMobile ? 20 : 28,
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8,
          }}>
            {heroContent.stats.map((s, i) => (
              <HeroStat key={i} number={s.number} suffix={s.suffix} label={s.label} delay={1.2 + i * 0.15} />
            ))}
          </div>
        </div>
      </div>

      {/* Scroll hint */}
      <div style={{
        position: 'absolute', bottom: 36, left: '50%', transform: 'translateX(-50%)',
        zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
        opacity: loaded ? 0.4 : 0, transition: 'opacity 1s 2s',
      }}>
        <span style={{ fontFamily: F.heading, fontSize: 10, color: C.white, textTransform: 'uppercase', letterSpacing: '0.15em' }}>Scroll</span>
        <ChevronDown size={16} color={C.white} style={{ animation: 'scrollIndicator 1.5s ease-in-out infinite' }} />
      </div>
    </section>
  );
}
