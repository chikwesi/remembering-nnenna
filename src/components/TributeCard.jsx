import { tributeId } from '../lib/tributes.js';

export function TributeCard({ tribute }) {
  return (
    <article className="tribute-card">
      <p>{tribute.message}</p>
      <div className="tribute-meta">
        {tribute.anonymous || !tribute.name ? 'Anonymous' : tribute.name} ·{' '}
        {tribute.relationship || 'In remembrance'}
        <br />
        {new Intl.DateTimeFormat('en-NG', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(new Date(tribute.created_at))}
      </div>
      <a className="tribute-read" href={`#read/${tributeId(tribute)}`}>
        Read this tribute
      </a>
    </article>
  );
}
