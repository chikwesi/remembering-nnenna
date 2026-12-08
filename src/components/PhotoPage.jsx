export function PhotoPage() {
  return (
    <section className="photo-page section-wrap" id="gallery">
      <div className="chapter-label">
        <span>03</span>
        <span>Photographs</span>
      </div>
      <div className="photo-heading">
        <p className="eyebrow">Moments we keep</p>
        <h2>A life, held in pictures.</h2>
        <p>
          One portrait to begin the album. More family photographs can be added as the book grows.
        </p>
      </div>
      <button
        className="photo-frame-button"
        type="button"
        onClick={() => window.open('/memorial-card.png', '_blank', 'noopener,noreferrer')}
      >
        <img src="/memorial-card.png" alt="Mrs Nnenna Ugwuji Akani Uwa" />
        <span>Mrs Nnenna Ugwuji Akani Uwa · Memorial portrait</span>
      </button>
      <a className="dedicated-back" href="#top">
        Return to the memorial
      </a>
    </section>
  );
}
