import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ZelligePattern } from '@/lib/ZelligePattern';

gsap.registerPlugin(ScrollTrigger);

const gridItems = [
  {
    image: '/images/architecture-mur.jpg',
    title: 'MURS',
    description: "Des surfaces qui racontent une histoire, pièce par pièce.",
  },
  {
    image: '/images/architecture-objet.jpg',
    title: 'OBJETS',
    description: "Du sous-verre au plateau, la beauté dans les détails.",
  },
  {
    image: '/images/architecture-sol.jpg',
    title: 'SOLS',
    description: "Marcher sur l'art, chaque pas une découverte.",
  },
  {
    image: '/images/architecture-espace.jpg',
    title: 'ESPACES',
    description: "Où le contemporain rencontre l'artisanat ancestral.",
  },
];

export default function Architecture() {
  const sectionRef = useRef<HTMLElement>(null);
  const shaderContainerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const zelligeRef = useRef<ZelligePattern | null>(null);

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    // Initialize zellige shader only on desktop
    const isMobile = window.innerWidth < 768;
    if (!isMobile && shaderContainerRef.current) {
      zelligeRef.current = new ZelligePattern(shaderContainerRef.current);
    }

    // Header animation
    if (headerRef.current) {
      const t = gsap.from(headerRef.current, {
        x: -40,
        opacity: 0,
        duration: 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: headerRef.current,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    // Grid cell animations
    if (gridRef.current) {
      const cells = gridRef.current.querySelectorAll('.arch-cell');
      const t = gsap.from(cells, {
        y: 60,
        opacity: 0,
        stagger: 0.15,
        duration: 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: gridRef.current,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);

      // Parallax on images
      cells.forEach((cell) => {
        const img = cell.querySelector('img');
        if (img) {
          const pt = gsap.fromTo(img, {
            y: -30,
          }, {
            y: 30,
            ease: 'none',
            scrollTrigger: {
              trigger: cell,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          });
          if (pt.scrollTrigger) triggers.push(pt.scrollTrigger);
        }
      });
    }

    return () => {
      triggers.forEach((t) => t.kill());
      if (zelligeRef.current) {
        zelligeRef.current.dispose();
        zelligeRef.current = null;
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="architecture"
      className="relative overflow-hidden"
      style={{ backgroundColor: '#E7D6C3' }}
    >
      {/* Shader Background */}
      <div
        ref={shaderContainerRef}
        className="absolute inset-0 z-0 hidden md:block"
      />

      {/* Content */}
      <div className="relative z-10 section-padding content-padding">
        <div className="max-w-[1400px] mx-auto">
          {/* Header */}
          <div ref={headerRef} className="mb-16 lg:mb-24" style={{ maxWidth: '600px' }}>
            <h2
              className="font-display uppercase"
              style={{
                fontSize: 'clamp(40px, 6vw, 96px)',
                letterSpacing: '0.02em',
                lineHeight: 0.95,
                color: '#2C2420',
              }}
            >
              L'ARCHITECTURE
              <br />
              DE LA BEAUTÉ
            </h2>
            <p
              className="font-sans mt-4"
              style={{
                fontSize: 'clamp(16px, 1.4vw, 22px)',
                letterSpacing: '0.04em',
                lineHeight: 1.65,
                color: 'rgba(44,36,32,0.7)',
              }}
            >
              Des murs aux sols, des objets aux espaces — chaque carreau trouve sa place.
            </p>
          </div>

          {/* Grid */}
          <div
            ref={gridRef}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
          >
            {gridItems.map((item, index) => (
              <div key={index} className="arch-cell group">
                <div className="overflow-hidden" style={{ aspectRatio: '3/4', borderRadius: '2px' }}>
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-600 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                </div>
                <h3
                  className="font-display uppercase mt-6"
                  style={{
                    fontSize: 'clamp(18px, 2vw, 32px)',
                    letterSpacing: '0.12em',
                    lineHeight: 1.2,
                    color: '#2C2420',
                  }}
                >
                  {item.title}
                </h3>
                <p
                  className="font-sans mt-2"
                  style={{
                    fontSize: 'clamp(14px, 1.1vw, 18px)',
                    letterSpacing: '0.03em',
                    lineHeight: 1.6,
                    color: 'rgba(44,36,32,0.6)',
                  }}
                >
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
