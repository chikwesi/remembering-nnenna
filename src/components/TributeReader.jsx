import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { PageFlip } from 'page-flip';
import { tributeId } from '../lib/tributes.js';
import { ShareActions } from './ShareActions.jsx';

function makePage(tribute, index, count) {
  const author = tribute.anonymous || !tribute.name ? 'Anonymous' : tribute.name;
  const page = document.createElement('article');
  page.className = 'book-page';
  page.dataset.density = 'soft';
  page.setAttribute('aria-label', `Tribute ${index + 1} by ${author}`);
  const content = document.createElement('div');
  content.className = 'book-page-content';
  const kicker = document.createElement('p');
  kicker.className = 'book-kicker';
  kicker.textContent = tribute.title || 'In loving memory of Nnenna';
  const quote = document.createElement('blockquote');
  quote.textContent = tribute.message;
  const signature = document.createElement('div');
  signature.className = 'book-signature';
  const name = document.createElement('strong');
  name.textContent = author;
  const relationship = document.createElement('span');
  relationship.textContent = tribute.relationship ? ` | ${tribute.relationship}` : '';
  signature.append(name, relationship);
  let starLink = null;
  if (tribute.candle_id) {
    starLink = document.createElement('a');
    starLink.className = 'book-page-star-link';
    starLink.href = `#sky/${encodeURIComponent(tributeId(tribute))}`;
    starLink.textContent = 'Find this star in the sky';
  }
  const footer = document.createElement('div');
  footer.className = 'book-page-footer';
  const title = document.createElement('span');
  title.textContent = 'Her light remains';
  const number = document.createElement('span');
  number.textContent = `${String(index + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
  footer.append(title, number);
  content.append(kicker, quote, signature);
  if (starLink) content.append(starLink);
  page.append(content, footer);
  return page;
}

function paginateTributes(tributes, width, height) {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none';
  document.body.append(probe);
  const pages = [];
  try {
    for (const tribute of tributes) {
      const tokens = tribute.message.match(/\S+\s*/g) || [''];
      let offset = 0;
      while (offset < tokens.length) {
        const page = makePage(tribute, pages.length, 0);
        page.style.width = `${width}px`;
        page.style.height = `${height}px`;
        probe.replaceChildren(page);
        const quote = page.querySelector('blockquote');
        const content = page.querySelector('.book-page-content');
        let low = 1;
        let high = tokens.length - offset;
        let fit = 1;
        while (low <= high) {
          const middle = Math.floor((low + high) / 2);
          quote.textContent = tokens.slice(offset, offset + middle).join('');
          if (content.scrollHeight <= content.clientHeight + 1) {
            fit = middle;
            low = middle + 1;
          } else high = middle - 1;
        }
        quote.textContent = tokens.slice(offset, offset + fit).join('');
        if (offset + fit < tokens.length) {
          page.querySelector('.book-signature')?.remove();
          page.querySelector('.book-page-star-link')?.remove();
        }
        page.dataset.tributeId = tributeId(tribute);
        pages.push(page);
        offset += fit;
      }
    }
    pages.forEach((page, index) => {
      page.querySelector('.book-page-footer span:last-child').textContent =
        `${index + 1} / ${pages.length}`;
    });
    return pages;
  } finally {
    probe.remove();
  }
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

export function TributeReader({ tributes, initialId, initialLayout = 'book' }) {
  const hostRef = useRef(null);
  const flip = useRef(null);
  const [page, setPage] = useState(0);
  const [mode, setMode] = useState('landscape');
  const [layout, setLayout] = useState(initialLayout);
  const [ready, setReady] = useState(false);
  const [pageCount, setPageCount] = useState(0);
  const [sizeRevision, setSizeRevision] = useState(0);
  const [search, setSearch] = useState('');
  const query = search.trim().toLocaleLowerCase();
  const visibleTributes = useMemo(
    () =>
      query
        ? tributes.filter((tribute) =>
            `${tribute.name || ''} ${tribute.relationship || ''} ${tribute.message || ''}`
              .toLocaleLowerCase()
              .includes(query),
          )
        : tributes,
    [tributes, query],
  );
  const reduceMotion =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function turnPage(direction) {
    const engine = flip.current;
    if (!engine) return;
    if (direction === 'next') engine.flipNext();
    else engine.flipPrev();
  }

  useEffect(() => {
    if (layout !== 'book' || !hostRef.current || !tributes.length) return;
    const container = hostRef.current;
    const stage = container.parentElement;
    const host = document.createElement('div');
    container.replaceChildren(host);
    const pageWidth = Math.max(
      250,
      Math.min(620, stage.clientWidth < 700 ? stage.clientWidth : stage.clientWidth / 2),
    );
    const pageHeight = Math.max(380, Math.min(860, (pageWidth * 560) / 420));
    container.style.height = `${pageHeight}px`;
    stage.style.minHeight = `${pageHeight}px`;
    const pages = paginateTributes(visibleTributes, pageWidth, pageHeight);
    const startPage = Math.max(
      0,
      pages.findIndex((page) => page.dataset.tributeId === decodeURIComponent(initialId || '')),
    );
    setPageCount(pages.length);
    const engine = new PageFlip(host, {
      width: pageWidth,
      height: pageHeight,
      size: 'fixed',
      minWidth: 250,
      maxWidth: 620,
      minHeight: 380,
      maxHeight: 860,
      maxShadowOpacity: 0.45,
      showCover: false,
      mobileScrollSupport: true,
      usePortrait: true,
      flippingTime: reduceMotion ? 1 : 850,
      startPage,
    });
    engine.on('flip', ({ data }) => setPage(data));
    engine.on('changeOrientation', ({ data }) => setMode(data));
    if (pages.length % 2) pages.push(makeClosingPage());
    engine.loadFromHTML(pages);
    let touchStart = null;
    const onTouchStart = (event) => {
      if (event.touches.length === 1) {
        const touch = event.touches[0];
        touchStart = { x: touch.clientX, y: touch.clientY, at: Date.now() };
      }
      event.stopPropagation();
    };
    const onTouchMove = (event) => event.stopPropagation();
    const onTouchEnd = (event) => {
      event.stopPropagation();
      const touch = event.changedTouches[0];
      if (!touch || !touchStart) return;
      const moved = Math.hypot(touch.clientX - touchStart.x, touch.clientY - touchStart.y);
      const isTap = moved < 12 && Date.now() - touchStart.at < 500;
      touchStart = null;
      if (!isTap) return;
      const bounds = stage.getBoundingClientRect();
      const edge = Math.min(80, Math.max(44, bounds.width * 0.15));
      if (touch.clientX < bounds.left + edge) {
        event.preventDefault();
        engine.flipPrev();
      } else if (touch.clientX > bounds.right - edge) {
        event.preventDefault();
        engine.flipNext();
      }
    };
    stage.addEventListener('touchstart', onTouchStart, { capture: true, passive: true });
    stage.addEventListener('touchmove', onTouchMove, { capture: true, passive: true });
    stage.addEventListener('touchend', onTouchEnd, { capture: true, passive: false });
    flip.current = engine;
    setPage(startPage);
    setMode(engine.getOrientation());
    setReady(true);
    return () => {
      stage.removeEventListener('touchstart', onTouchStart, true);
      stage.removeEventListener('touchmove', onTouchMove, true);
      stage.removeEventListener('touchend', onTouchEnd, true);
      flip.current = null;
      try {
        engine.destroy();
      } catch {
        host.replaceChildren();
      }
      host.remove();
    };
  }, [visibleTributes, initialId, reduceMotion, layout, sizeRevision]);

  useEffect(() => {
    let active = true;
    let timer;
    const resize = () => {
      if (!active) return;
      clearTimeout(timer);
      timer = setTimeout(() => setSizeRevision((value) => value + 1), 150);
    };
    window.addEventListener('resize', resize);
    document.fonts?.ready.then(resize);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('book-mode', layout === 'book');
    return () => document.documentElement.classList.remove('book-mode');
  }, [layout]);

  useEffect(() => {
    const handleKey = (event) => {
      if (
        event.target instanceof HTMLElement &&
        event.target.closest('input, textarea, [contenteditable="true"]')
      )
        return;
      if (layout === 'book' && event.key === 'ArrowRight') {
        event.preventDefault();
        turnPage('next');
      }
      if (layout === 'book' && event.key === 'ArrowLeft') {
        event.preventDefault();
        turnPage('prev');
      }
    };
    addEventListener('keydown', handleKey);
    return () => removeEventListener('keydown', handleKey);
  }, [layout]);

  return (
    <main className={`reader reader--${layout}`} id="reader">
      <header className="reader-top">
        <a href="#tributes" className="reader-back" aria-label="Close the book">
          <svg
            className="reader-back__icon"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
          <span className="reader-back__label">Close the book</span>
        </a>
        <span className="reader-top__title">The book of remembrance</span>
        <span>{visibleTributes.length} tributes</span>
      </header>
      <div className="book-intro">
        <p className="eyebrow">Words left with love</p>
        <h1>Her story lives in ours.</h1>
        <p>
          {layout === 'book'
            ? 'Use the page controls or tap a page edge to turn.'
            : 'Scroll to read every tribute in one continuous view.'}
        </p>
      </div>
      <div className="reader-tools">
        <div className="reader-layout-switch" role="group" aria-label="Reading layout">
          <button type="button" aria-pressed={layout === 'book'} onClick={() => setLayout('book')}>
            Book view
          </button>
          <button
            type="button"
            aria-pressed={layout === 'continuous'}
            onClick={() => setLayout('continuous')}
          >
            Continuous scroll
          </button>
        </div>
        <div className="book-search">
          <input
            id="tribute-search"
            type="search"
            aria-label="Search approved tributes by name or words"
            value={search}
            onInput={(event) => setSearch(event.currentTarget.value)}
            placeholder="Search tributes by name or words"
          />
          {search && (
            <button type="button" onClick={() => setSearch('')}>
              Clear search
            </button>
          )}
        </div>
      </div>
      {visibleTributes.length ? (
        layout === 'book' ? (
          <>
            <div className="book-stage" aria-label="Tribute book">
              <div className="book-host" ref={hostRef} />
            </div>
            <nav className="book-controls" aria-label="Book navigation">
              <button
                type="button"
                onClick={() => turnPage('prev')}
                disabled={!ready || page === 0}
                aria-label="Previous page"
              >
                <svg
                  className="book-control__icon"
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M19 12H5m6-7-7 7 7 7" />
                </svg>
                <span className="book-control__label">Previous page</span>
              </button>
              <span aria-live="polite">
                Page {Math.min(page + 1, pageCount)} of {pageCount} ·{' '}
                {mode === 'portrait' ? 'Single page' : 'Two page spread'}
              </span>
              <button
                type="button"
                onClick={() => turnPage('next')}
                disabled={!ready || page >= pageCount - (mode === 'portrait' ? 1 : 2)}
                aria-label="Next page"
              >
                <svg
                  className="book-control__icon"
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14m-6-7 7 7-7 7" />
                </svg>
                <span className="book-control__label">Next page</span>
              </button>
            </nav>
          </>
        ) : (
          <div className="continuous-tributes" aria-label="All tributes">
            {visibleTributes.map((tribute, index) => (
              <article className="continuous-tribute" key={tributeId(tribute)}>
                <p className="book-kicker">In loving memory of Nnenna</p>
                {tribute.title && <h3>{tribute.title}</h3>}
                <blockquote>{tribute.message}</blockquote>
                <div className="book-signature">
                  <strong>{tribute.anonymous || !tribute.name ? 'Anonymous' : tribute.name}</strong>
                  <span>{tribute.relationship ? ` | ${tribute.relationship}` : ''}</span>
                </div>
                {tribute.candle_id && (
                  <a
                    className="book-page-star-link"
                    href={`#sky/${encodeURIComponent(tributeId(tribute))}`}
                  >
                    Find this star in the sky
                  </a>
                )}
                <div className="book-page-footer">
                  <span>Her light remains</span>
                  <span>
                    {String(index + 1).padStart(2, '0')} /{' '}
                    {String(visibleTributes.length).padStart(2, '0')}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
        <p className="book-empty">
          {query
            ? 'No approved tributes match that search.'
            : 'The first pages are waiting to be written.'}
        </p>
      )}
      <div className="book-exit">
        <a href="#tributes">Back to tributes</a>
        <a href="#write">Write a tribute</a>
        <a href="#sky">Open the star sky</a>
      </div>
      <ShareActions
        label="Share the tribute book"
        url={`${location.origin}${location.pathname}#read${visibleTributes[0] ? `/${encodeURIComponent(tributeId(visibleTributes[0]))}` : ''}`}
      />
    </main>
  );
}
