import { CanvasLightField } from './CanvasLightField.jsx';

const shareText = encodeURIComponent(
  "Please visit Nnenna's memorial page, read the tributes, and leave a candle or memory in her honour:",
);

export function Hero() {
  return (
    <section className="hero section-wrap">
      <CanvasLightField className="hero-light-field" />
      <img className="floral floral-hero" src="/floral-corner.png" alt="" aria-hidden="true" />
      <div className="hero-copy">
        <p className="eyebrow">
          Memorial edition <span className="poster-number">No. 01</span>
        </p>
        <h1>
          In loving memory of <em>Nnenna.</em>
        </h1>
        <p className="lede">
          A gentle place to gather the stories, prayers, and small moments that keep her close.
        </p>
        <div className="hero-actions">
          <a className="gold-button" href="#tribute-form">
            Share a memory
          </a>
          <a className="text-button" href="#story">
            Turn the page <span>↓</span>
          </a>
          <a
            className="text-button whatsapp-link"
            href={`https://wa.me/?text=${shareText}%20${encodeURIComponent(window.location.origin)}`}
            target="_blank"
            rel="noreferrer"
          >
            Share on WhatsApp
          </a>
        </div>
        <p className="date-line">
          7 November 2026 <span>·</span> 61 years of light
        </p>
        <div className="poster-footer">
          <span>Mrs Nnenna Ugwuji Akani Uwa</span>
          <span>née Nina Alich​i</span>
        </div>
      </div>
      <div className="portrait-card">
        <div className="portrait-frame">
          <img src="/memorial-card.png" alt="Mrs Nnenna Ugwuji Akani Uwa" />
        </div>
        <div className="portrait-caption">
          <span>Mrs Nnenna Ugwuji Akani Uwa</span>
          <span>née Nina Alich​i</span>
        </div>
      </div>
    </section>
  );
}
