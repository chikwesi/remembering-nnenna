import { Header } from './components/Header.jsx';
import { Hero } from './components/Hero.jsx';
import { Story } from './components/Story.jsx';
import { CandleSection } from './components/CandleSection.jsx';
import { Tributes } from './components/Tributes.jsx';
import { TributeForm } from './components/TributeForm.jsx';

export function App() {
  return (
    <>
      <div className="grain" />
      <Header />
      <main id="top">
        <Hero />
        <Story />
        <CandleSection />
        <Tributes />
        <TributeForm />
      </main>
      <footer className="footer section-wrap">
        <span>Made with love for the Alich​i family</span>
        <span>Her light remains · 2026</span>
      </footer>
    </>
  );
}
