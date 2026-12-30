import { useEffect, useLayoutEffect, useState } from 'preact/hooks';
import { useHomeMotion } from './lib/homeMotion.js';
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
          .select('*')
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
    const refreshUpdates = () => refresh();
    const channel = supabase
      .channel('memorial-approved-tributes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tributes' }, refreshUpdates)
      .subscribe((status, error) => {
        if (error) console.warn('Tribute realtime connection:', status, error.message);
        if (status === 'SUBSCRIBED') refreshUpdates();
      });
    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  useHomeMotion(!/^#(read|sky)(\/|$)/.test(hash) && hash !== '#gallery');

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
        <CanvasLightField className="memorial-page__stars" />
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
            <a href="#gallery">View photographs</a>
          </div>
        </footer>
      </div>
    </>
  );
}
