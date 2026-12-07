import { useEffect, useState } from 'preact/hooks';
import { supabase } from './lib/supabase.js';
import { looksLikeSpam, validateTribute } from './lib/security.js';
import { TributeCard } from './components/TributeCard.jsx';
import { Candle } from './components/Candle.jsx';

const fallbackTributes = [
  { name: 'Adaeze', relationship: 'Niece', message: 'Aunty Nnenna had a way of making you feel seen. I will always carry her warmth, her laughter, and the way she called my name.', created_at: '2026-11-22' },
  { name: 'Chinedu', relationship: 'Family friend', message: 'May the beautiful memories of her kindness be a blessing to everyone who had the joy of knowing her. Rest well, ma.', created_at: '2026-11-18' },
  { name: 'The Alichi family', relationship: 'With love', message: 'She gave generously, listened deeply, and loved without keeping count. Her light is still with us, in every room we enter together.', created_at: '2026-11-12' }
];

const scrollTo = (id) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });

export function App() {
  const [tributes, setTributes] = useState(fallbackTributes);
  const [shown, setShown] = useState(3);
  const [candleCount, setCandleCount] = useState(128);
  const [candleLit, setCandleLit] = useState(false);
  const [formStatus, setFormStatus] = useState('');
  const [formStartedAt] = useState(Date.now());

  useEffect(() => {
    if (!supabase) return;
    supabase.from('tributes').select('name,relationship,message,created_at').eq('approved', true).order('created_at', { ascending: false }).then(({ data }) => {
      if (data?.length) setTributes(data);
    });
  }, []);

  const lightCandle = async () => {
    if (candleLit) return;
    setCandleLit(true); setCandleCount((value) => value + 1);
    if (supabase) await supabase.from('candles').insert({});
  };

  const submitTribute = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const raw = Object.fromEntries(new FormData(form));
    if (looksLikeSpam(raw, formStartedAt)) { setFormStatus('Thank you. Your words have been received.'); form.reset(); return; }
    const result = validateTribute(raw);
    if (result.error) { setFormStatus(result.error); return; }
    if (!supabase) { setFormStatus('The family review form is being connected. Please try again soon.'); return; }
    const { error } = await supabase.from('tributes').insert({ ...result.value, approved: false });
    if (error) { setFormStatus('Something went wrong. Please try again.'); return; }
    form.reset(); setFormStatus('Thank you. Your words have been sent to the family for review.');
  };

  return <>
    <div className="grain" />
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark">✦</span><span>her light remains</span></a><nav aria-label="Main navigation"><a href="#story">Her story</a><a href="#tributes">Tributes</a><a href="#candle">Light a candle</a></nav><button className="outline-button" onClick={() => scrollTo('#tribute-form')}>Write in the book</button></header>
    <main id="top">
      <section className="hero section-wrap"><img className="floral floral-hero" src="/floral-corner.png" alt="" aria-hidden="true" /><div className="hero-copy"><p className="eyebrow">Memorial edition <span className="poster-number">No. 01</span></p><h1>In loving memory of <em>Nnenna.</em></h1><p className="lede">A gentle place to gather the stories, prayers, and small moments that keep her close.</p><div className="hero-actions"><button className="gold-button" onClick={() => scrollTo('#tribute-form')}>Share a memory</button><a className="text-button" href="#story">Turn the page <span>↓</span></a></div><p className="date-line">7 November 2026 <span>·</span> 61 years of light</p><div className="poster-footer"><span>Mrs Nnenna Ugwuji Akani Uwa</span><span>née Nina Alich​i</span></div></div><div className="portrait-card"><div className="portrait-frame"><img src="/memorial-card.png" alt="Mrs Nnenna Ugwuji Akani Uwa" /></div><div className="portrait-caption"><span>Mrs Nnenna Ugwuji Akani Uwa</span><span>née Nina Alich​i</span></div></div></section>
      <section className="chapter section-wrap" id="story"><img className="floral floral-story" src="/floral-corner.png" alt="" aria-hidden="true" /><div className="chapter-label"><span>01</span><span>Her story</span></div><div className="chapter-grid"><div><h2>A life that made room for everyone.</h2></div><div className="story-copy"><p>She was daughter, sister, wife, mother, aunty — and, to so many, the person who made a room feel warmer simply by entering it.</p><p>This book is for the details that matter: the laugh we can still hear, the advice that arrives at the right time, the kindness that became part of who we are.</p><p className="pull-quote">“May her soul rest in peace, and may the love she gave keep finding its way through us.”</p></div></div></section>
      <section className="candle-section section-wrap" id="candle"><div className="candle-copy"><p className="eyebrow">A small gesture, held together</p><h2>Light a candle<br /><em>for her memory.</em></h2><p>Each flame is a quiet hello. Add yours to the page and see the glow grow.</p></div><Candle count={candleCount} onLight={lightCandle} lit={candleLit} /></section>
      <section className="tributes section-wrap" id="tributes"><img className="floral floral-tribute" src="/floral-corner.png" alt="" aria-hidden="true" /><div className="section-heading"><div><p className="eyebrow">From the book</p><h2>Words left with love</h2></div><div className="chapter-label"><span>02</span><span>Tributes</span></div></div><div className="tribute-grid">{tributes.slice(0, shown).map((tribute) => <TributeCard key={`${tribute.name}-${tribute.created_at}`} tribute={tribute} />)}</div><div className="center-action"><button className="outline-button" onClick={() => setShown((value) => value + 3)}>Read more tributes</button></div></section>
      <section className="write-section section-wrap" id="tribute-form"><div className="form-intro"><p className="eyebrow">Leave a page in her book</p><h2>Tell us how you remember her.</h2><p>Every tribute is read by the family before it appears here. Thank you for helping us keep this a kind, considered space.</p></div><form className="tribute-form" onSubmit={submitTribute}><label>Your name<input name="name" required maxLength="80" placeholder="How should we sign your page?" /></label><label>Your relationship<input name="relationship" maxLength="80" placeholder="Daughter, friend, neighbour…" /></label><label>Your memory<textarea name="message" required maxLength="1200" rows="5" placeholder="Write a memory, a prayer, or a few words of love…" /></label><label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off" /></label><div className="form-footer"><span className="form-note">Your tribute will be reviewed before publishing.</span><button className="gold-button" type="submit">Submit tribute</button></div><p className="success-message" role="status">{formStatus}</p></form></section>
    </main><footer className="footer section-wrap"><span>Made with love for the Alich​i family</span><span>Her light remains · 2026</span></footer>
  </>;
}
