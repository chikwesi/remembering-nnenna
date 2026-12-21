import { useEffect, useState } from 'preact/hooks';
import { supabase } from './lib/supabase.js';
import { sampleTributes } from './lib/tributes.js';
import { TributeReader } from './components/TributeReader.jsx';
import { Header } from './components/Header.jsx';
import { Hero } from './components/Hero.jsx';
import { Story } from './components/Story.jsx';
import { ServiceDetails } from './components/ServiceDetails.jsx';
import { CandleSection } from './components/CandleSection.jsx';
import { Tributes } from './components/Tributes.jsx';
import { TributeForm } from './components/TributeForm.jsx';
import { PhotoPage } from './components/PhotoPage.jsx';
import { MemorySky } from './components/MemorySky.jsx';
import { CanvasLightField } from './components/CanvasLightField.jsx';

function CandlePage() {
  return (
    <>
      <div className="grain" />
      <Header />
      <main id="top" className="dedicated-page">
        <CandleSection />
        <a className="dedicated-back" href="#top">
          Return to the memorial
        </a>
      </main>
    </>
  );
}

export function App() {
  const [tributes, setTributes] = useState(sampleTributes);
  const [hash, setHash] = useState(location.hash);

  useEffect(() => {
    const updateHash = () => setHash(location.hash);
    addEventListener('hashchange', updateHash);
    return () => removeEventListener('hashchange', updateHash);
  }, []);

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    const loadApprovedTributes = async () => {
      const { data, error } = await supabase
        .from('tributes')
        .select('id,name,relationship,message,created_at')
        .eq('approved', true)
        .order('created_at', { ascending: false });

      if (active && !error && data) setTributes(data);
    };

    const channel = supabase
      .channel('public-approved-tributes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tributes' },
        loadApprovedTributes,
      )
      .subscribe();

    loadApprovedTributes();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  if (hash.startsWith('#read/'))
    return <TributeReader tributes={tributes} initialId={hash.slice(6)} />;
  if (hash === '#candle') return <MemorySky tributes={tributes} />;
  if (hash === '#gallery')
    return (
      <>
        <div className="grain" />
        <Header />
        <main id="top" className="dedicated-page">
          <PhotoPage />
        </main>
      </>
    );

  return (
    <>
      <div className="grain" />
      <Header />
      <main id="top" className="night-memorial">
        <CanvasBackdrop />
        <Hero />
        <Story />
        <ServiceDetails />
        <CandleSection />
        <Tributes tributes={tributes} />
        <TributeForm />
      </main>
      <footer className="footer section-wrap">
        <span>Made with love for the Alich​i family</span>
        <span>Her light remains · 2026</span>
      </footer>
    </>
  );
}

function CanvasBackdrop() {
  return <CanvasLightField className="site-wide-light-field" />;
}
