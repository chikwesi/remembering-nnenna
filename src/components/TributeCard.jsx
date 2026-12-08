export function TributeCard({ tribute }) {
  return (
    <article className="tribute-card">
      <p>{tribute.message}</p>
      <div className="tribute-meta">
        {tribute.name} · {tribute.relationship || 'In remembrance'}
        <br />
        {new Intl.DateTimeFormat('en-NG', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(new Date(tribute.created_at))}
      </div>
    </article>
  );
}
