import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Problem() {
  const sectionRef = useRef<HTMLElement>(null);
  const statRef = useRef<HTMLSpanElement>(null);
  const textBlockRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    // Count-up animation for stats
    if (statRef.current) {
      const counter = { val: 0 };
      const t = gsap.to(counter, {
        val: 92,
        duration: 2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: statRef.current,
          start: 'top 80%',
          end: 'top 40%',
          scrub: true,
        },
        onUpdate: () => {
          if (statRef.current) {
            statRef.current.textContent = Math.floor(counter.val).toString();
          }
        },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    // Text block stagger animation
    if (textBlockRef.current) {
      const lines = textBlockRef.current.querySelectorAll('.problem-line');
      const t = gsap.from(lines, {
        x: -60,
        opacity: 0,
        stagger: 0.15,
        duration: 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: textBlockRef.current,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    // Image slide-in
    if (imageRef.current) {
      const t = gsap.from(imageRef.current, {
        x: 80,
        opacity: 0,
        rotate: 3,
        duration: 1.2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: imageRef.current,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    // Quote character reveal
    if (quoteRef.current) {
      const t = gsap.from(quoteRef.current, {
        opacity: 0,
        y: 30,
        duration: 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: quoteRef.current,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="probleme"
      style={{ backgroundColor: '#FFFFFF' }}
      className="section-padding content-padding"
    >
      {/* Part 1 — Dramatic Statement */}
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-0 items-start max-w-[1400px] mx-auto">
        {/* Left 55% — Statement */}
        <div ref={textBlockRef} className="w-full lg:w-[55%]">
          <div className="problem-line">
            <span
              className="font-display"
              style={{
                fontSize: 'clamp(64px, 10vw, 144px)',
                letterSpacing: '0.01em',
                lineHeight: 0.85,
                color: '#590800',
              }}
            >
              <span ref={statRef}>0</span> M
            </span>
          </div>
          <div className="problem-line">
            <span
              className="font-display"
              style={{
                fontSize: 'clamp(64px, 10vw, 144px)',
                letterSpacing: '0.01em',
                lineHeight: 0.85,
                color: '#590800',
              }}
            >
              TONNES
            </span>
          </div>
          <div className="problem-line">
            <span
              className="font-display"
              style={{
                fontSize: 'clamp(36px, 4.5vw, 72px)',
                letterSpacing: '0.02em',
                lineHeight: 1.0,
                color: '#2C2420',
                textTransform: 'uppercase',
              }}
            >
              DE DÉCHETS TEXTILES
            </span>
          </div>
          <div className="problem-line">
            <span
              className="font-display-italic"
              style={{
                fontSize: 'clamp(16px, 1.4vw, 22px)',
                letterSpacing: '0.04em',
                lineHeight: 1.65,
                color: '#2C2420',
              }}
            >
              chaque année.
            </span>
          </div>
        </div>

        {/* Right 45% — Floating Image */}
        <div
          ref={imageRef}
          className="w-full lg:w-[45%] lg:-mt-10 flex justify-center lg:justify-end"
        >
          <div
            className="relative overflow-hidden"
            style={{
              width: '100%',
              maxWidth: '420px',
              aspectRatio: '3/4',
              border: '2px solid #E7D6C3',
            }}
          >
            <img
              src="/images/textile-waste.jpg"
              alt="Textile waste in a Tunisian workshop"
              className="w-full h-full object-cover"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      {/* Part 2 — Context Band */}
      <div
        className="mt-20 lg:mt-32"
        style={{ backgroundColor: '#E7D6C3' }}
      >
        <div
          ref={quoteRef}
          className="max-w-[1400px] mx-auto text-center content-padding"
          style={{
            paddingTop: 'clamp(60px, 8vh, 100px)',
            paddingBottom: 'clamp(60px, 8vh, 100px)',
          }}
        >
          <blockquote
            className="font-display uppercase mx-auto"
            style={{
              fontSize: 'clamp(24px, 3vw, 48px)',
              letterSpacing: '0.02em',
              lineHeight: 1.15,
              color: '#590800',
              maxWidth: '900px',
            }}
          >
            L'industrie textile est l'une des plus polluantes au monde — et pourtant, ces matières rejetées sont riches de couleur, de texture et d'histoire. Elles méritent mieux que l'oubli.
          </blockquote>
          <p
            className="text-caption mt-6"
            style={{ color: '#628560' }}
          >
            — TEX-TILE
          </p>
        </div>
      </div>
    </section>
  );
}
