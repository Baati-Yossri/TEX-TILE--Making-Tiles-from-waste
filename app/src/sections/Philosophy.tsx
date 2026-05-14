import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MosaicField } from '@/lib/MosaicField';

gsap.registerPlugin(ScrollTrigger);

export default function Philosophy() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const mosaicRef = useRef<MosaicField | null>(null);
  const line1Ref = useRef<HTMLDivElement>(null);
  const line2Ref = useRef<HTMLDivElement>(null);
  const line3Ref = useRef<HTMLDivElement>(null);
  const line4Ref = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const attributionRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    // Background mosaic at reduced opacity
    if (canvasContainerRef.current && window.innerWidth >= 768) {
      mosaicRef.current = new MosaicField(canvasContainerRef.current);
      if (canvasContainerRef.current) {
        canvasContainerRef.current.style.opacity = '0.15';
      }
    }

    // Line animations
    const animateLine = (ref: React.RefObject<HTMLDivElement | null>, delay: number, isColorShift: boolean = false) => {
      if (!ref.current) return;
      const chars = ref.current.querySelectorAll('.phil-char');
      if (chars.length === 0) {
        // If no chars split, animate the whole line
        const t = gsap.from(ref.current, {
          opacity: 0,
          y: 30,
          duration: 0.8,
          delay,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
        });
        if (t.scrollTrigger) triggers.push(t.scrollTrigger);
        return;
      }

      if (isColorShift) {
        const t = gsap.fromTo(chars,
          { opacity: 0, color: '#FFFFFF' },
          {
            opacity: 1,
            color: '#EFAF85',
            stagger: 0.02,
            duration: 0.4,
            delay,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 70%',
              toggleActions: 'play none none reverse',
            },
          }
        );
        if (t.scrollTrigger) triggers.push(t.scrollTrigger);
      } else {
        const t = gsap.from(chars, {
          opacity: 0,
          stagger: 0.02,
          duration: 0.4,
          delay,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
        });
        if (t.scrollTrigger) triggers.push(t.scrollTrigger);
      }
    };

    animateLine(line1Ref, 0, false);
    animateLine(line2Ref, 0.3, true);

    // Divider
    if (dividerRef.current) {
      const t = gsap.from(dividerRef.current, {
        scaleX: 0,
        duration: 0.8,
        delay: 0.5,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: dividerRef.current,
          start: 'top 70%',
          toggleActions: 'play none none reverse',
        },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    animateLine(line3Ref, 0.8, false);
    animateLine(line4Ref, 1.1, true);

    // Attribution
    if (attributionRef.current) {
      const t = gsap.from(attributionRef.current, {
        opacity: 0,
        duration: 0.6,
        delay: 1.5,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: attributionRef.current,
          start: 'top 70%',
          toggleActions: 'play none none reverse',
        },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    return () => {
      triggers.forEach((t) => t.kill());
      if (mosaicRef.current) {
        mosaicRef.current.dispose();
        mosaicRef.current = null;
      }
    };
  }, []);

  // Helper to split text into chars
  const splitChars = (text: string) => {
    return text.split('').map((char, i) => (
      <span
        key={i}
        className="phil-char inline-block"
        style={{ willChange: 'opacity, color' }}
      >
        {char === ' ' ? '\u00A0' : char}
      </span>
    ));
  };

  return (
    <section
      ref={sectionRef}
      id="philosophie"
      className="relative overflow-hidden flex flex-col items-center justify-center"
      style={{
        backgroundColor: '#055152',
        minHeight: '80vh',
      }}
    >
      {/* Background mosaic */}
      <div
        ref={canvasContainerRef}
        className="absolute inset-0 z-0 hidden md:block"
      />

      {/* Content */}
      <div
        className="relative z-10 text-center content-padding py-20 lg:py-32"
      >
        <div ref={line1Ref}>
          <span
            className="font-display uppercase block"
            style={{
              fontSize: 'clamp(56px, 10vw, 160px)',
              letterSpacing: '0.02em',
              lineHeight: 0.92,
              color: '#FFFFFF',
            }}
          >
            {splitChars("CE N'EST PAS")}
          </span>
        </div>

        <div ref={line2Ref}>
          <span
            className="font-display uppercase block"
            style={{
              fontSize: 'clamp(56px, 10vw, 160px)',
              letterSpacing: '0.02em',
              lineHeight: 0.92,
              color: '#EFAF85',
            }}
          >
            {splitChars('UN CARREAU.')}
          </span>
        </div>

        {/* Divider */}
        <div
          ref={dividerRef}
          className="mx-auto my-8 lg:my-12"
          style={{
            width: '120px',
            height: '1px',
            backgroundColor: 'rgba(255,255,255,0.3)',
            transformOrigin: 'center',
          }}
        />

        <div ref={line3Ref}>
          <span
            className="font-display uppercase block"
            style={{
              fontSize: 'clamp(40px, 6vw, 96px)',
              letterSpacing: '0.02em',
              lineHeight: 0.95,
              color: '#FFFFFF',
            }}
          >
            {splitChars("C'EST UNE")}
          </span>
        </div>

        <div ref={line4Ref}>
          <span
            className="font-display uppercase block"
            style={{
              fontSize: 'clamp(40px, 6vw, 96px)',
              letterSpacing: '0.02em',
              lineHeight: 0.95,
              color: '#EFAF85',
            }}
          >
            {splitChars('SECONDE VIE.')}
          </span>
        </div>

        <p
          ref={attributionRef}
          className="text-caption mt-12 lg:mt-16"
          style={{ color: 'rgba(255,255,255,0.5)' }}
        >
          — TEX-TILE
        </p>
      </div>
    </section>
  );
}
