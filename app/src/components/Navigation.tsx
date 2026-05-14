import { useEffect, useRef, useState } from 'react';

const navLinks = [
  { label: 'LE PROBLÈME', href: '#probleme' },
  { label: 'LA TRANSFORMATION', href: '#transformation' },
  { label: 'MATÉRIAUX', href: '#materiaux' },
  { label: 'ARCHITECTURE', href: '#architecture' },
  { label: 'PHILOSOPHIE', href: '#philosophie' },
];

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.5);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        height: '64px',
        backgroundColor: scrolled ? 'rgba(231, 214, 195, 0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
      }}
    >
      <div className="flex items-center justify-between h-full content-padding">
        {/* Logo */}
        <a
          href="#"
          className="flex items-center gap-3"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <img
            src="/images/logo.png"
            alt="TEX-TILE"
            className="w-5 h-5 object-contain"
          />
          <span
            className="font-sans font-medium text-sm tracking-[0.35em] uppercase transition-colors duration-300"
            style={{ color: scrolled ? '#000000' : '#FFFFFF' }}
          >
            TEX-TILE
          </span>
        </a>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center" style={{ gap: 'clamp(24px, 3vw, 48px)' }}>
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="text-nav transition-colors duration-300 hover:text-peach"
              style={{ color: scrolled ? '#000000' : '#FFFFFF' }}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col justify-center items-center gap-2"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span
            className="block w-6 h-0.5 transition-all duration-300"
            style={{
              backgroundColor: scrolled ? '#000000' : '#FFFFFF',
              transform: menuOpen ? 'rotate(45deg) translateY(5px)' : 'none',
            }}
          />
          <span
            className="block w-6 h-0.5 transition-all duration-300"
            style={{
              backgroundColor: scrolled ? '#000000' : '#FFFFFF',
              transform: menuOpen ? 'rotate(-45deg) translateY(-5px)' : 'none',
              opacity: menuOpen ? 1 : 1,
            }}
          />
        </button>
      </div>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 top-16 md:hidden flex flex-col items-center justify-center gap-8"
          style={{ backgroundColor: '#E7D6C3', zIndex: 40 }}
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="font-display uppercase transition-colors duration-300 hover:text-peach"
              style={{
                fontSize: 'clamp(40px, 6vw, 96px)',
                color: '#590800',
              }}
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}
