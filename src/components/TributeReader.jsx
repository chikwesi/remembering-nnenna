import { tributeId } from '../lib/tributes.js';

export function TributeReader({ tributes, initialId }) {
  return (
    <main className="reader" id="reader">
      <header className="reader-top">
        <a href="#tributes" className="reader-back">
          Close the book
        </a>
        <span>The book of remembrance</span>
        <span>{tributes.length} pages</span>
      </header>
      <div className="reader-pages">
        {tributes.map((tribute, index) => (
          <section
            className="reader-page"
            id={`page-${tributeId(tribute)}`}
            key={tributeId(tribute)}
            aria-label={`Tribute ${index + 1} by ${tribute.name}`}
          >
            <div className="reader-paper">
              <div className="reader-inner">
                <p className="reader-kicker">In loving memory of Nnenna</p>
                <div className="reader-rule" />
                <blockquote>{tribute.message}</blockquote>
                <div className="reader-signature">
                  <strong>{tribute.name}</strong>
                  <span>{tribute.relationship || 'In remembrance'}</span>
                </div>
                <div className="reader-bottom">
                  <span>Her light remains</span>
                  <span>
                    {String(index + 1).padStart(2, '0')} /{' '}
                    {String(tributes.length).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </div>
            <div className="reader-turn" aria-hidden="true" />
          </section>
        ))}
      </div>
      <nav className="reader-controls" aria-label="Tribute pages">
        <a href="#tributes">Back to tributes</a>
        <span>Scroll to turn the pages</span>
        <a href="#tribute-form">Write a tribute</a>
      </nav>
    </main>
  );
}
