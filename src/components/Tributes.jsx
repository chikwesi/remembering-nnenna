import { TributeCard } from './TributeCard.jsx';
import { tributeId } from '../lib/tributes.js';

const FEATURED_RELATIONSHIPS = ['Husband', 'Daughter', 'Sister'];

function matchesRelationship(tribute, role) {
  const relationship = String(tribute.relationship || '').toLowerCase();
  if (/\bin[\s-]law\b/.test(relationship)) return false;
  return relationship
    .split(/[^a-z]+/)
    .filter(Boolean)
    .includes(role.toLowerCase());
}

function selectFeaturedTributes(tributes) {
  const picked = [];
  const used = new Set();
  for (const role of FEATURED_RELATIONSHIPS) {
    const match = tributes.find(
      (tribute) => !used.has(tributeId(tribute)) && matchesRelationship(tribute, role),
    );
    if (match) {
      picked.push(match);
      used.add(tributeId(match));
    }
  }
  return picked.length ? picked : tributes.slice(0, 3);
}

export function Tributes({ tributes, loading = false, error = '' }) {
  const featured = selectFeaturedTributes(tributes);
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
      {featured.length ? (
        <div className="tribute-grid" style={{ '--tribute-columns': featured.length }}>
          {featured.map((tribute) => (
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
      </div>
    </section>
  );
}
