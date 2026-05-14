import { useEffect, useRef, useState } from 'react';
import { useLenis } from '@/hooks/useLenis';
import Navigation from '@/components/Navigation';
import Hero from '@/sections/Hero';
import Problem from '@/sections/Problem';
import Transformation from '@/sections/Transformation';
import Gallery from '@/sections/Gallery';
import Architecture from '@/sections/Architecture';
import Philosophy from '@/sections/Philosophy';
import Footer from '@/sections/Footer';

function App() {
  const [loaded, setLoaded] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  useLenis();

  useEffect(() => {
    // Wait for fonts and images
    const loadPromise = Promise.all([
      document.fonts.ready,
      new Promise<void>((resolve) => {
        const images = document.querySelectorAll('img');
        if (images.length === 0) {
          resolve();
          return;
        }
        let loaded = 0;
        images.forEach((img) => {
          if (img.complete) {
            loaded++;
            if (loaded === images.length) resolve();
          } else {
            img.addEventListener('load', () => {
              loaded++;
              if (loaded === images.length) resolve();
            });
            img.addEventListener('error', () => {
              loaded++;
              if (loaded === images.length) resolve();
            });
          }
        });
      }),
    ]);

    loadPromise.then(() => {
      // Fade out loader
      if (loaderRef.current) {
        loaderRef.current.style.transition = 'opacity 0.6s ease';
        loaderRef.current.style.opacity = '0';
        setTimeout(() => {
          setLoaded(true);
        }, 600);
      } else {
        setLoaded(true);
      }
    });

    // Fallback: hide loader after 3 seconds
    const fallback = setTimeout(() => {
      setLoaded(true);
    }, 3000);

    return () => clearTimeout(fallback);
  }, []);

  return (
    <>
      {/* Page Loader */}
      {!loaded && (
        <div
          ref={loaderRef}
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <div className="flex flex-col items-center gap-4">
            <img
              src="/images/logo.png"
              alt="TEX-TILE"
              className="w-20 h-20 object-contain animate-pulse"
            />
            <span
              className="font-sans font-medium text-sm tracking-[0.35em] uppercase animate-pulse"
              style={{ color: '#2C2420' }}
            >
              TEX-TILE
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className={loaded ? 'opacity-100' : 'opacity-0'} style={{ transition: 'opacity 0.3s ease' }}>
        <Navigation />
        <main>
          <Hero />
          <Problem />
          <Transformation />
          <Gallery />
          <Architecture />
          <Philosophy />
        </main>
        <Footer />
      </div>
    </>
  );
}

export default App;
