import { useState } from 'preact/hooks';
import { TributeCard } from './TributeCard.jsx';
import { tributeId } from '../lib/tributes.js';

export function Tributes({ tributes }) {
  const [shown, setShown] = useState(3);
  return (
    <section className="tributes section-wrap" id="tributes">
      <img className="floral floral-tribute" src="/floral-corner.png" alt="" aria-hidden="true" />
      <div className="section-heading">
        <div>
          <p className="eyebrow">From the book</p>
          <h2>Words left with love</h2>
        </div>
        <div className="chapter-label">
          <span>02</span>
          <span>Tributes</span>
        </div>
      </div>
      <div className="tribute-grid">
        {tributes.slice(0, shown).map((tribute) => (
          <TributeCard key={tributeId(tribute)} tribute={tribute} />
        ))}
      </div>
      <div className="center-action">
        <a className="outline-button" href={`#read/${tributeId(tributes[0])}`}>
          Open the tribute book
        </a>
        <button className="outline-button" onClick={() => setShown((value) => value + 3)}>
          Read more tributes
        </button>
      </div>
    </section>
  );
}
