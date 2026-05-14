import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    number: '01',
    title: 'RÉCUPÉRATION',
    description: "Nous collectons les chutes de tissu auprès des ateliers de confection tunisiens. Chaque fragment est trié, nettoyé et préparé.",
    tag: 'ZÉRO DÉCHET',
    image: '/images/process-collection.jpg',
    imageAlt: 'Hands sorting fabric scraps',
  },
  {
    number: '02',
    title: 'COMPOSITION',
    description: "Les fibres sont disposées à la main dans des moules, créant des mosaïques uniques. Aucun deux carreaux ne se ressemblent.",
    tag: 'FAIT MAIN',
    image: '/images/process-composition.jpg',
    imageAlt: 'Pouring resin over fabric fragments',
  },
  {
    number: '03',
    title: 'CRISTALLISATION',
    description: "La résine transparente enveloppe les tissus, les figeant dans le temps. Le résultat : un matériau beau, durable et intemporel.",
    tag: 'TIMELESS',
    image: '/images/process-crystal.jpg',
    imageAlt: 'Finished tile with mint tea',
  },
];

export default function Transformation() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    // Header animation
    if (headerRef.current) {
      const words = headerRef.current.querySelectorAll('.trans-word');
      const t = gsap.from(words, {
        y: 50,
        opacity: 0,
        stagger: 0.06,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: headerRef.current,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    // Step animations
    stepsRef.current.forEach((step, index) => {
      if (!step) return;

      const circle = step.querySelector('.step-circle');
      const image = step.querySelector('.step-image');
      const title = step.querySelector('.step-title');
      const desc = step.querySelector('.step-desc');
      const tag = step.querySelector('.step-tag');

      if (circle) {
        const t = gsap.from(circle, {
          scale: 0,
          opacity: 0,
          duration: 0.6,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: step,
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
        });
        if (t.scrollTrigger) triggers.push(t.scrollTrigger);
      }

      if (image) {
        const fromX = index % 2 === 1 ? -80 : 80;
        const t = gsap.from(image, {
          x: fromX,
          opacity: 0,
          duration: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: step,
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
        });
        if (t.scrollTrigger) triggers.push(t.scrollTrigger);
      }

      if (title && desc && tag) {
        const t = gsap.from([title, desc, tag], {
          y: (i) => [30, 20, 15][i],
          opacity: 0,
          stagger: 0.12,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: step,
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
        });
        if (t.scrollTrigger) triggers.push(t.scrollTrigger);
      }
    });

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="transformation"
      style={{ backgroundColor: '#2C2420' }}
      className="section-padding content-padding"
    >
      <div className="max-w-[1400px] mx-auto relative">
        {/* Vertical Timeline Line */}
        <div
          className="absolute left-1/2 top-0 bottom-0 w-px hidden lg:block"
          style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
        />

        {/* Section Header */}
        <div ref={headerRef} className="text-center mb-20 lg:mb-32">
          <h2
            className="font-display uppercase"
            style={{
              fontSize: 'clamp(40px, 6vw, 96px)',
              letterSpacing: '0.02em',
              lineHeight: 0.95,
              color: '#FFFFFF',
            }}
          >
            <span className="trans-word inline-block">DE</span>{' '}
            <span className="trans-word inline-block">LA</span>{' '}
            <span className="trans-word inline-block">CHUTE</span>{' '}
            <span className="trans-word inline-block">AU</span>{' '}
            <span className="trans-word inline-block">CARREAU</span>
          </h2>
          <p
            className="font-sans mt-4"
            style={{
              fontSize: 'clamp(16px, 1.4vw, 22px)',
              letterSpacing: '0.04em',
              lineHeight: 1.65,
              color: 'rgba(255,255,255,0.6)',
            }}
          >
            Un processus circulaire, local et profondément humain.
          </p>
        </div>

        {/* Process Steps */}
        {steps.map((step, index) => {
          const isReversed = index % 2 === 1;
          return (
            <div
              key={step.number}
              ref={(el) => { stepsRef.current[index] = el; }}
              className={`relative flex flex-col lg:flex-row items-center gap-8 lg:gap-0 mb-20 lg:mb-32 last:mb-0 ${
                isReversed ? 'lg:flex-row-reverse' : ''
              }`}
            >
              {/* Timeline Circle */}
              <div
                className="step-circle absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden lg:flex items-center justify-center"
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  border: '1px solid rgba(255,255,255,0.3)',
                  zIndex: 2,
                }}
              >
                <span
                  className="font-display"
                  style={{ fontSize: '20px', color: '#EFAF85' }}
                >
                  {step.number}
                </span>
              </div>

              {/* Image */}
              <div
                className={`step-image w-full lg:w-[45%] ${isReversed ? 'lg:pr-16' : 'lg:pl-16'}`}
                style={{ order: isReversed ? 2 : 0 }}
              >
                <div
                  className="overflow-hidden"
                  style={{
                    aspectRatio: '4/3',
                    transform: `rotate(${isReversed ? '-2' : '2'}deg)`,
                  }}
                >
                  <img
                    src={step.image}
                    alt={step.imageAlt}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>

              {/* Text Block */}
              <div
                className={`w-full lg:w-[45%] ${isReversed ? 'lg:pl-16 lg:text-right' : 'lg:pr-16'}`}
                style={{ order: isReversed ? 0 : 2 }}
              >
                {/* Mobile step number */}
                <div
                  className="lg:hidden flex items-center justify-center mb-4"
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    border: '1px solid rgba(255,255,255,0.3)',
                  }}
                >
                  <span className="font-display" style={{ fontSize: '20px', color: '#EFAF85' }}>
                    {step.number}
                  </span>
                </div>

                <h3
                  className="step-title font-display uppercase"
                  style={{
                    fontSize: 'clamp(36px, 4.5vw, 72px)',
                    letterSpacing: '0.02em',
                    lineHeight: 1.0,
                    color: '#FFFFFF',
                  }}
                >
                  {step.title}
                </h3>
                <p
                  className="step-desc font-sans mt-4"
                  style={{
                    fontSize: 'clamp(16px, 1.4vw, 22px)',
                    letterSpacing: '0.04em',
                    lineHeight: 1.65,
                    color: 'rgba(255,255,255,0.7)',
                    maxWidth: '480px',
                  }}
                >
                  {step.description}
                </p>
                <p
                  className="step-tag text-caption mt-4"
                  style={{ color: '#628560' }}
                >
                  {step.tag}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
