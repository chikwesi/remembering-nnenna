import { useEffect, useState } from 'preact/hooks';
import { supabase } from './lib/supabase.js';
import { sampleTributes } from './lib/tributes.js';
import { TributeReader } from './components/TributeReader.jsx';
import { Header } from './components/Header.jsx';
import { Hero } from './components/Hero.jsx';
import { Story } from './components/Story.jsx';
import { CandleSection } from './components/CandleSection.jsx';
import { Tributes } from './components/Tributes.jsx';
import { TributeForm } from './components/TributeForm.jsx';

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
    supabase
      .from('tributes')
      .select('id,name,relationship,message,created_at')
      .eq('approved', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setTributes(data);
      });
  }, []);

  useEffect(() => {
    if (!hash.startsWith('#read/')) return;
    requestAnimationFrame(() =>
      document.getElementById(`page-${decodeURIComponent(hash.slice(6))}`)?.scrollIntoView(),
    );
  }, [hash, tributes]);

  if (hash.startsWith('#read/')) return <TributeReader tributes={tributes} />;

  return (
    <>
      <div className="grain" />
      <Header />
      <main id="top">
        <Hero />
        <Story />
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
