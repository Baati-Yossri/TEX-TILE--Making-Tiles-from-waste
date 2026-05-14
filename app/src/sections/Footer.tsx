import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const footerNavLinks = [
  { label: 'LE PROBLÈME', href: '#probleme' },
  { label: 'LA TRANSFORMATION', href: '#transformation' },
  { label: 'MATÉRIAUX', href: '#materiaux' },
  { label: 'ARCHITECTURE', href: '#architecture' },
  { label: 'PHILOSOPHIE', href: '#philosophie' },
];

const socialLinks = [
  { label: 'Instagram', href: '#' },
  { label: 'Pinterest', href: '#' },
  { label: 'LinkedIn', href: '#' },
];

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!footerRef.current) return;

    const rows = footerRef.current.querySelectorAll('.footer-row');
    const t = gsap.from(rows, {
      y: 30,
      opacity: 0,
      stagger: 0.1,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: footerRef.current,
        start: 'top 90%',
        toggleActions: 'play none none reverse',
      },
    });

    return () => {
      if (t.scrollTrigger) t.scrollTrigger.kill();
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer
      ref={footerRef}
      style={{ backgroundColor: '#2C2420' }}
      className="content-padding"
    >
      <div
        className="max-w-[1400px] mx-auto"
        style={{
          paddingTop: 'clamp(60px, 8vh, 100px)',
          paddingBottom: 'clamp(24px, 3vh, 40px)',
        }}
      >
        {/* Row 1 — Brand block */}
        <div className="footer-row flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          {/* Left — Brand */}
          <div>
            <span
              className="font-sans font-medium block"
              style={{
                fontSize: '16px',
                letterSpacing: '0.3em',
                color: '#FFFFFF',
                textTransform: 'uppercase',
              }}
            >
              TEX-TILE
            </span>
            <span
              className="text-caption block mt-2"
              style={{ color: 'rgba(255,255,255,0.5)' }}
            >
              WASTE FABRIC. TIMELESS TILES.
            </span>
          </div>

          {/* Right — Nav links */}
          <div className="flex flex-wrap gap-6">
            {footerNavLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-nav transition-colors duration-300 hover:text-peach"
                style={{ color: '#FFFFFF' }}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        {/* Row 2 — Divider */}
        <div
          className="footer-row"
          style={{
            height: '1px',
            backgroundColor: 'rgba(255,255,255,0.1)',
            margin: 'clamp(32px, 4vh, 56px) 0',
          }}
        />

        {/* Row 3 — Bottom bar */}
        <div className="footer-row flex flex-col md:flex-row justify-between items-center gap-4">
          <span
            className="text-caption"
            style={{
              fontSize: '11px',
              color: 'rgba(255,255,255,0.4)',
            }}
          >
            &copy; 2025 TEX-TILE. Tous droits réservés.
          </span>

          <span
            className="text-caption"
            style={{
              fontSize: '11px',
              color: 'rgba(255,255,255,0.4)',
            }}
          >
            Tunisie
          </span>

          <div className="flex gap-6">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-caption transition-colors duration-300 hover:text-peach"
                style={{
                  fontSize: '11px',
                  color: 'rgba(255,255,255,0.4)',
                }}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
