import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MosaicField } from '@/lib/MosaicField';

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const sublineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const mosaicFieldRef = useRef<MosaicField | null>(null);

  useEffect(() => {
    if (!canvasContainerRef.current) return;

    mosaicFieldRef.current = new MosaicField(canvasContainerRef.current);

    // Hero entrance animation
    document.fonts.ready.then(() => {
      const tl = gsap.timeline({ delay: 0.3 });

      // Headline words
      if (headlineRef.current) {
        const words = headlineRef.current.querySelectorAll('.hero-word');
        tl.from(words, {
          y: 60,
          opacity: 0,
          duration: 1,
          stagger: 0.08,
          ease: 'power3.out',
        }, 0.3);
      }

      // Subline
      if (sublineRef.current) {
        tl.from(sublineRef.current, {
          y: 30,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
        }, 0.8);
      }

      // CTA
      if (ctaRef.current) {
        tl.from(ctaRef.current, {
          y: 20,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
        }, 1.1);
      }

      // Scroll indicator
      if (scrollIndicatorRef.current) {
        tl.from(scrollIndicatorRef.current, {
          opacity: 0,
          duration: 0.8,
        }, 1.4);
      }
    });

    // Scroll-driven fade out
    if (sectionRef.current) {
      const contentEls = sectionRef.current.querySelectorAll('.hero-fade');
      gsap.to(contentEls, {
        opacity: 0,
        y: -40,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: '50% top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    return () => {
      if (mosaicFieldRef.current) {
        mosaicFieldRef.current.dispose();
        mosaicFieldRef.current = null;
      }
      ScrollTrigger.getAll().forEach((t) => {
        if (t.vars.trigger === sectionRef.current) t.kill();
      });
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative w-full overflow-hidden"
      style={{ height: '100vh' }}
    >
      {/* WebGL Canvas Container */}
      <div
        ref={canvasContainerRef}
        className="absolute inset-0 z-0"
      />

      {/* Content Overlay */}
      <div
        className="relative z-10 flex flex-col justify-end h-full content-padding"
        style={{ paddingBottom: 'clamp(60px, 10vh, 120px)' }}
      >
        {/* Headline */}
        <h1
          ref={headlineRef}
          className="font-display uppercase hero-fade"
          style={{
            fontSize: 'clamp(56px, 10vw, 160px)',
            letterSpacing: '0.02em',
            lineHeight: 0.92,
            color: '#FFFFFF',
            textShadow: '0 2px 40px rgba(0,0,0,0.3)',
            maxWidth: '900px',
          }}
        >
          <span className="hero-word inline-block">WASTE</span>{' '}
          <span className="hero-word inline-block">BECOMING</span>{' '}
          <span className="hero-word inline-block">BEAUTY.</span>
        </h1>

        {/* Subline */}
        <p
          ref={sublineRef}
          className="font-sans hero-fade"
          style={{
            fontSize: 'clamp(16px, 1.4vw, 22px)',
            letterSpacing: '0.04em',
            lineHeight: 1.65,
            color: 'rgba(255,255,255,0.85)',
            maxWidth: '560px',
            marginTop: 'clamp(24px, 3vh, 48px)',
          }}
        >
          TEX-TILE transforms textile waste into handcrafted resin mosaic tiles — each piece a second life, each tile a story.
        </p>

        {/* CTA */}
        <a
          ref={ctaRef}
          href="#transformation"
          onClick={(e) => {
            e.preventDefault();
            document.querySelector('#transformation')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="inline-block hero-fade transition-all duration-400 hover:bg-white hover:text-black"
          style={{
            fontFamily: 'Inter, sans-serif',
            fontWeight: 500,
            fontSize: 'clamp(10px, 0.8vw, 13px)',
            letterSpacing: '0.3em',
            lineHeight: 1.4,
            textTransform: 'uppercase',
            color: '#FFFFFF',
            border: '1px solid rgba(255,255,255,0.5)',
            padding: '16px 40px',
            marginTop: 'clamp(48px, 6vh, 80px)',
            width: 'fit-content',
          }}
        >
          DÉCOUVRIR
        </a>
      </div>

      {/* Scroll Indicator */}
      <div
        ref={scrollIndicatorRef}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center hero-fade"
        style={{ opacity: 0.5 }}
      >
        <div className="w-px h-10 bg-white/50 relative">
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white/50 animate-scroll-bounce"
          />
        </div>
      </div>
    </section>
  );
}
