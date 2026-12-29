import { useState } from 'preact/hooks';
import { TributeCard } from './TributeCard.jsx';
import { tributeId } from '../lib/tributes.js';

export function Tributes({ tributes, loading = false, error = '' }) {
  const [shown, setShown] = useState(3);
  return (
    <section className="tributes section-wrap" id="tributes" data-reveal>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Shared in remembrance</p>
          <h2>Words left with love</h2>
        </div>
        <div className="chapter-label">
          <span>{String(tributes.length).padStart(2, '0')}</span>
          <span>Tributes</span>
        </div>
      </div>
      {tributes.length ? (
        <div className="tribute-grid" style={{ '--tribute-columns': Math.min(tributes.length, 3) }}>
          {tributes.slice(0, shown).map((tribute) => (
            <TributeCard key={tributeId(tribute)} tribute={tribute} />
          ))}
        </div>
      ) : (
        <p className="book-empty">
          {loading ? 'Loading tributes…' : error || 'The first approved tributes will appear here.'}
        </p>
      )}
      <div className="center-action">
        {tributes.length > 0 && (
          <a className="outline-button" href={`#read/${tributeId(tributes[0])}`}>
            Open the tribute book
          </a>
        )}
        {tributes.length > shown && (
          <button className="outline-button" onClick={() => setShown((value) => value + 3)}>
            Read more tributes
          </button>
        )}
      </div>
    </section>
  );
}
