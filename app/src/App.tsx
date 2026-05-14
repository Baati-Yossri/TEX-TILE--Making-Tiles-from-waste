import { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { useLenis } from '@/hooks/useLenis';
import Navigation from '@/components/Navigation';
import Hero from '@/sections/Hero';

// Lazy load sections below the fold
const Problem = lazy(() => import('@/sections/Problem'));
const Transformation = lazy(() => import('@/sections/Transformation'));
const Gallery = lazy(() => import('@/sections/Gallery'));
const Architecture = lazy(() => import('@/sections/Architecture'));
const Philosophy = lazy(() => import('@/sections/Philosophy'));
const Footer = lazy(() => import('@/sections/Footer'));

function App() {
  const [loaded, setLoaded] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  useLenis();

  useEffect(() => {
    // Scroll to top on refresh to ensure smooth initial experience
    window.scrollTo(0, 0);

    // Optimized loader: only wait for fonts and the logo image
    const criticalImages = ['/images/logo.png'];
    
    const loadPromise = Promise.all([
      document.fonts.ready,
      ...criticalImages.map(src => {
        return new Promise<void>((resolve) => {
          const img = new Image();
          img.src = src;
          if (img.complete) resolve();
          else {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          }
        });
      })
    ]);

    loadPromise.then(() => {
      // Fade out loader
      if (loaderRef.current) {
        loaderRef.current.style.transition = 'opacity 0.8s cubic-bezier(0.65, 0, 0.35, 1)';
        loaderRef.current.style.opacity = '0';
        setTimeout(() => {
          setLoaded(true);
        }, 800);
      } else {
        setLoaded(true);
      }
    });

    // Fallback: hide loader after 2.5 seconds
    const fallback = setTimeout(() => {
      setLoaded(true);
    }, 2500);

    return () => clearTimeout(fallback);
  }, []);

  return (
    <>
      {/* Page Loader */}
      {!loaded && (
        <div
          ref={loaderRef}
          className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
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
      <div className={loaded ? 'opacity-100' : 'opacity-0'} style={{ transition: 'opacity 0.5s ease' }}>
        <Navigation />
        <main>
          <Hero />
          <Suspense fallback={<div className="h-[50vh]" />}>
            <Problem />
            <Transformation />
            <Gallery />
            <Architecture />
            <Philosophy />
            <Footer />
          </Suspense>
        </main>
      </div>
    </>
  );
}

export default App;
