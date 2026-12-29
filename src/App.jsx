import { useEffect, useLayoutEffect, useState } from 'preact/hooks';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { supabase } from './lib/supabase.js';
import { Header } from './components/Header.jsx';
import { Hero } from './components/Hero.jsx';
import { Story } from './components/Story.jsx';
import { ServiceDetails } from './components/ServiceDetails.jsx';
import { CandleSection } from './components/CandleSection.jsx';
import { Tributes } from './components/Tributes.jsx';
import { PhotoPage } from './components/PhotoPage.jsx';
import { MemorySky } from './components/MemorySky.jsx';
import { TributeReader } from './components/TributeReader.jsx';
import { CanvasLightField } from './components/CanvasLightField.jsx';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [tributes, setTributes] = useState([]);
  const [tributesLoaded, setTributesLoaded] = useState(!supabase);
  const [tributeError, setTributeError] = useState(
    supabase ? '' : 'Tributes are unavailable because the database is not configured.',
  );
  const [hash, setHash] = useState(location.hash);
  const [lightId, setLightId] = useState(null);

  useEffect(() => {
    const syncHash = () => setHash(location.hash);
    addEventListener('hashchange', syncHash);
    return () => removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    if (hash !== '#write') return;
    history.replaceState(null, '', '#candle');
    requestAnimationFrame(() => window.dispatchEvent(new Event('nnenna:write-tribute')));
  }, [hash]);

  useLayoutEffect(() => {
    if (!supabase) return;
    let active = true;
    const refresh = async (initial = false) => {
      try {
        const { data, error } = await supabase
          .from('tributes')
          .select('id,name,relationship,message,created_at,anonymous,candle_id')
          .eq('approved', true)
          .order('created_at', { ascending: false });
        if (error) throw error;
        if (active) {
          setTributes(data || []);
          setTributeError('');
        }
      } catch {
        if (active) setTributeError('Tributes could not be loaded. Please refresh to try again.');
      } finally {
        if (active && initial) setTributesLoaded(true);
      }
    };
    refresh(true);
    const channel = supabase
      .channel('memorial-approved-tributes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tributes' }, refresh)
      .subscribe();
    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.querySelector('.memorial-page');
    if (!root) return;
    const context = gsap.context(() => {
      gsap.utils.toArray('[data-reveal]').forEach((section) => {
        gsap.fromTo(
          section,
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            duration: 0.8,
            ease: 'power2.out',
            scrollTrigger: { trigger: section, start: 'top 88%', once: true },
          },
        );
      });
      gsap.utils.toArray('[data-reveal]').forEach((section) => {
        const details = section.querySelectorAll(
          '.programme-item, .tribute-card, .candle-copy, .tribute-step, .story-section__quote',
        );
        if (!details.length) return;
        gsap.fromTo(
          details,
          { autoAlpha: 0, y: 14 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: { trigger: section, start: 'top 80%', once: true },
          },
        );
      });
    }, root);
    return () => context.revert();
  }, [hash]);

  if (hash === '#read' || hash.startsWith('#read/')) {
    const readTarget = hash.slice(6);
    const initialLayout = readTarget === 'continuous' ? 'continuous' : 'book';
    const initialId = initialLayout === 'continuous' ? '' : readTarget;
    if (!tributesLoaded || tributeError) {
      return (
        <main className="reader">
          <p className="book-empty" role="status">
            {tributeError || 'Opening the tribute book…'}
          </p>
        </main>
      );
    }
    return (
      <TributeReader tributes={tributes} initialId={initialId} initialLayout={initialLayout} />
    );
  }
  if (hash === '#sky' || hash.startsWith('#sky/'))
    return (
      <MemorySky
        tributes={tributes}
        initialTributeId={hash.startsWith('#sky/') ? decodeURIComponent(hash.slice(5)) : null}
        onLightCreated={setLightId}
      />
    );
  if (hash === '#gallery')
    return (
      <>
        <Header />
        <PhotoPage />
      </>
    );

  return (
    <>
      <CanvasLightField className="memorial-page__stars" />
      <div className="memorial-page" id="top">
        <Header />
        <main>
          <Hero />
          <Story />
          <ServiceDetails />
          <CandleSection lightId={lightId} onLightCreated={setLightId} />
          <Tributes tributes={tributes} loading={!tributesLoaded} error={tributeError} />
        </main>
        <footer className="site-footer">
          <span>In loving memory of Mrs Nnenna Ugwuji Akani Uwa</span>
          <div className="site-footer__links">
            <a href="#read">Read the tribute book</a>
            <a href="#sky">Open the star sky</a>
          </div>
        </footer>
      </div>
    </>
  );
}
