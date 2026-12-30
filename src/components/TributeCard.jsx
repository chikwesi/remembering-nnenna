import { useState } from 'preact/hooks';

const CARD_EXCERPT_LENGTH = 360;

function excerpt(message, maxLength = CARD_EXCERPT_LENGTH) {
  const text = String(message || '')
    .trim()
    .replace(/\s+/g, ' ');
  if (text.length <= maxLength) return { text, truncated: false };
  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(' ');
  const trimmed = (lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).replace(
    /[\s,.;:!?-]+$/,
    '',
  );
  return { text: `${trimmed}…`, truncated: true };
}

export function TributeCard({ tribute }) {
  const [expanded, setExpanded] = useState(false);
  const fullMessage = String(tribute.message || '')
    .trim()
    .replace(/\s+/g, ' ');
  const { text, truncated } = excerpt(fullMessage);

  return (
    <article className="tribute-card">
      <p>{expanded || !truncated ? fullMessage : text}</p>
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
      {truncated && (
        <button
          type="button"
          className="tribute-read"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </article>
  );
}
