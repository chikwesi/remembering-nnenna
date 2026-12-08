import { useEffect, useRef, useState } from 'preact/hooks';
import { PageFlip } from 'page-flip';
import { tributeId } from '../lib/tributes.js';

function makePage(tribute, index, count) {
  const page = document.createElement('article');
  page.className = 'book-page';
  page.dataset.density = 'soft';
  page.setAttribute('aria-label', `Tribute ${index + 1} by ${tribute.name}`);
  const content = document.createElement('div');
  content.className = 'book-page-content';
  const kicker = document.createElement('p');
  kicker.className = 'book-kicker';
  kicker.textContent = 'In loving memory of Nnenna';
  const quote = document.createElement('blockquote');
  quote.textContent = tribute.message;
  const signature = document.createElement('div');
  signature.className = 'book-signature';
  const name = document.createElement('strong');
  name.textContent = tribute.name;
  const relationship = document.createElement('span');
  relationship.textContent = tribute.relationship || 'In remembrance';
  signature.append(name, relationship);
  const footer = document.createElement('div');
  footer.className = 'book-page-footer';
  const title = document.createElement('span');
  title.textContent = 'Her light remains';
  const number = document.createElement('span');
  number.textContent = `${String(index + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
  footer.append(title, number);
  content.append(kicker, quote, signature, footer);
  page.append(content);
  return page;
}

function makeClosingPage() {
  const page = document.createElement('article');
  page.className = 'book-page book-closing-page';
  page.dataset.density = 'soft';
  page.setAttribute('aria-label', 'End of the book');
  const message = document.createElement('p');
  message.textContent = 'Her light remains.';
  page.append(message);
  return page;
}

export function TributeReader({ tributes, initialId }) {
  const hostRef = useRef(null);
  const flip = useRef(null);
  const wheelAt = useRef(0);
  const [page, setPage] = useState(0);
  const [mode, setMode] = useState('landscape');
  const [ready, setReady] = useState(false);
  const reduceMotion =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function turnPage(direction) {
    const engine = flip.current;
    if (!engine) return;
    if (direction === 'next') engine.flipNext();
    else engine.flipPrev();
  }

  useEffect(() => {
    if (!hostRef.current || !tributes.length) return;
    const host = hostRef.current;
    const startPage = Math.max(
      0,
      tributes.findIndex((tribute) => tributeId(tribute) === decodeURIComponent(initialId || '')),
    );
    const engine = new PageFlip(host, {
      width: 420,
      height: 560,
      size: 'stretch',
      minWidth: 250,
      maxWidth: 480,
      minHeight: 380,
      maxHeight: 640,
      maxShadowOpacity: 0.45,
      showCover: false,
      mobileScrollSupport: false,
      usePortrait: true,
      flippingTime: reduceMotion ? 1 : 850,
      startPage,
    });
    engine.on('flip', ({ data }) => setPage(data));
    engine.on('changeOrientation', ({ data }) => setMode(data));
    const pages = tributes.map((tribute, index) => makePage(tribute, index, tributes.length));
    if (pages.length % 2) pages.push(makeClosingPage());
    engine.loadFromHTML(pages);
    flip.current = engine;
    setPage(startPage);
    setMode(engine.getOrientation());
    setReady(true);
    return () => {
      flip.current = null;
      try {
        engine.destroy();
      } catch {
        host.replaceChildren();
      }
    };
  }, [tributes, initialId, reduceMotion]);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        turnPage('next');
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        turnPage('prev');
      }
    };
    addEventListener('keydown', handleKey);
    return () => removeEventListener('keydown', handleKey);
  }, []);

  function turnWithWheel(event) {
    if (Math.abs(event.deltaY) < 12 || Date.now() - wheelAt.current < 950) return;
    wheelAt.current = Date.now();
    if (event.deltaY > 0) turnPage('next');
    else turnPage('prev');
  }

  return (
    <main className="reader" id="reader">
      <header className="reader-top">
        <a href="#tributes" className="reader-back">
          Close the book
        </a>
        <span>The book of remembrance</span>
        <span>{tributes.length} tributes</span>
      </header>
      <div className="book-intro">
        <p className="eyebrow">Words left with love</p>
        <h1>Her story lives in ours.</h1>
        <p>Turn a page, swipe, or scroll to read each tribute.</p>
      </div>
      {tributes.length ? (
        <div className="book-stage" onWheel={turnWithWheel} aria-label="Tribute book">
          <div className="book-host" ref={hostRef} />
        </div>
      ) : (
        <p className="book-empty">The first pages are waiting to be written.</p>
      )}
      <nav className="book-controls" aria-label="Book navigation">
        <button type="button" onClick={() => turnPage('prev')} disabled={!ready || page === 0}>
          Previous page
        </button>
        <span aria-live="polite">
          Page {Math.min(page + 1, tributes.length)} of {tributes.length} ·{' '}
          {mode === 'portrait' ? 'Single page' : 'Two page spread'}
        </span>
        <button
          type="button"
          onClick={() => turnPage('next')}
          disabled={!ready || page >= tributes.length - (mode === 'portrait' ? 1 : 2)}
        >
          Next page
        </button>
      </nav>
      <div className="book-exit">
        <a href="#tributes">Back to tributes</a>
        <a href="#tribute-form">Write a tribute</a>
      </div>
    </main>
  );
}
