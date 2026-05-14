import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const galleryItems = [
  {
    name: 'BORDEAUX',
    nameAccent: 'INTENSE',
    description: "Des fibres teintes dans les profondeurs du bordeaux, figées dans la résine comme des pétales de rose pétrifiés.",
    image: '/images/tile-bordeaux.jpg',
  },
  {
    name: 'SAUGE',
    nameAccent: 'MÉDITERRANÉENNE',
    description: "Le vert des tissus végétaux, l'odeur du thym et de l'olivier, capturé dans la transparence du verre.",
    image: '/images/tile-sauge.jpg',
  },
  {
    name: 'TERRE',
    nameAccent: 'CUITE',
    description: "La chaleur de l'artisanat tunisien, la terre, le soleil — immortalisée dans chaque fragment.",
    image: '/images/tile-terre.jpg',
  },
];

export default function Gallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const imagesRef = useRef<(HTMLDivElement | null)[]>([]);
  const textsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    if (!sectionRef.current || !stickyRef.current) return;

    // Create quickSetters for better performance
    const imageOpacitySetters = imagesRef.current.map(img => img ? gsap.quickSetter(img, "opacity") : null);
    const imageScaleSetters = imagesRef.current.map(img => img ? gsap.quickSetter(img, "scale") : null);
    const textOpacitySetters = textsRef.current.map(text => text ? gsap.quickSetter(text, "opacity") : null);
    const textYSetters = textsRef.current.map(text => text ? gsap.quickSetter(text, "y", "px") : null);

    const mainTrigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const progress = self.progress;
        const totalSteps = galleryItems.length;
        const stepProgress = 1 / totalSteps;
        const currentStep = Math.min(Math.floor(progress / stepProgress), totalSteps - 1);
        const localProgress = (progress - currentStep * stepProgress) / stepProgress;

        if (currentStep !== activeIndexRef.current) {
          activeIndexRef.current = currentStep;
          setActiveIndex(currentStep);
        }

        // Update images and texts using quickSetters
        for (let i = 0; i < totalSteps; i++) {
          const imgOpacity = imageOpacitySetters[i];
          const imgScale = imageScaleSetters[i];
          const txtOpacity = textOpacitySetters[i];
          const txtY = textYSetters[i];

          if (i === currentStep) {
            imgOpacity?.(1 - localProgress * 0.7);
            imgScale?.(1 + localProgress * 0.1);
            txtOpacity?.(1 - localProgress);
            txtY?.(-localProgress * 40);
          } else if (i === currentStep + 1) {
            imgOpacity?.(0.3 + localProgress * 0.7);
            imgScale?.(1.1 - localProgress * 0.1);
            txtOpacity?.(localProgress);
            txtY?.((1 - localProgress) * 60);
          } else if (i < currentStep) {
            imgOpacity?.(0.3);
            imgScale?.(1.1);
            txtOpacity?.(0);
            txtY?.(60);
          } else {
            imgOpacity?.(0.3);
            imgScale?.(1.1);
            txtOpacity?.(0);
            txtY?.(60);
          }
        }
      },
    });

    return () => {
      mainTrigger.kill();
    };
  }, []); // Empty dependency array is key!

  const handleDotClick = (index: number) => {
    if (!sectionRef.current) return;
    const sectionHeight = sectionRef.current.offsetHeight;
    const targetScroll = sectionRef.current.offsetTop + (sectionHeight / galleryItems.length) * index;
    window.scrollTo({ top: targetScroll, behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      id="materiaux"
      className="relative"
      style={{ height: `${galleryItems.length * 100}vh` }}
    >
      <div
        ref={stickyRef}
        className="sticky top-0 h-screen overflow-hidden"
      >
        {/* Images */}
        {galleryItems.map((item, index) => (
          <div
            key={index}
            ref={(el) => { imagesRef.current[index] = el; }}
            className="absolute inset-0 will-change-transform"
            style={{
              opacity: index === 0 ? 1 : 0.3,
              transform: index === 0 ? 'scale(1)' : 'scale(1.1)',
            }}
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-full object-cover"
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
            {/* Dark overlay for text readability */}
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.1) 40%, transparent 70%)',
              }}
            />
          </div>
        ))}

        {/* Text Overlays */}
        {galleryItems.map((item, index) => (
          <div
            key={`text-${index}`}
            ref={(el) => { textsRef.current[index] = el; }}
            className="absolute bottom-0 left-0 z-10 will-change-transform"
            style={{
              padding: 'clamp(40px, 6vh, 80px)',
              opacity: index === 0 ? 1 : 0,
              transform: index === 0 ? 'translateY(0)' : 'translateY(60px)',
            }}
          >
            <h3
              className="font-display uppercase"
              style={{
                fontSize: 'clamp(40px, 6vw, 96px)',
                letterSpacing: '0.02em',
                lineHeight: 0.95,
                color: '#FFFFFF',
                textShadow: '0 2px 30px rgba(0,0,0,0.5)',
              }}
            >
              {item.name}
              <br />
              <span style={{ color: '#EFAF85' }}>{item.nameAccent}</span>
            </h3>
            <p
              className="font-sans mt-4"
              style={{
                fontSize: 'clamp(16px, 1.4vw, 22px)',
                letterSpacing: '0.04em',
                lineHeight: 1.65,
                color: 'rgba(255,255,255,0.85)',
                maxWidth: '480px',
              }}
            >
              {item.description}
            </p>
          </div>
        ))}

        {/* Navigation Dots */}
        <div className="absolute right-8 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3">
          {galleryItems.map((_, index) => (
            <button
              key={index}
              onClick={() => handleDotClick(index)}
              className="w-3 h-3 rounded-full transition-all duration-300"
              style={{
                border: '1px solid rgba(255,255,255,0.5)',
                backgroundColor: index === activeIndex ? '#FFFFFF' : 'transparent',
              }}
              aria-label={`Go to gallery item ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
