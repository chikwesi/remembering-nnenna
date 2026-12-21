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
          The family announcement is kept here in full, alongside the photographs and memories
          shared by her family.
        </p>
      </div>
      <button
        className="photo-frame-button"
        type="button"
        onClick={() => window.open('/memorial-card.png', '_blank', 'noopener,noreferrer')}
      >
        <img src="/memorial-card.png" alt="Mrs Nnenna Ugwuji Akani Uwa" />
        <span>Family announcement · Funeral programme</span>
      </button>
      <a className="dedicated-back" href="#top">
        Return to the memorial
      </a>
    </section>
  );
}
