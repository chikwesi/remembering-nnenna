import { ShareActions } from './ShareActions.jsx';

export function Hero() {
  return (
    <section className="hero-panel" data-reveal aria-labelledby="memorial-title">
      <div className="hero-panel__copy">
        <p className="overline">
          <span /> A life, in memories
        </p>
        <p className="hero-panel__intro">In loving memory of</p>
        <h1 id="memorial-title">
          Nnenna
          <br />
          <em>Ugwuji Akani Uwa</em>
        </h1>
        <p className="hero-panel__nee">Nee Nina Alichi</p>
        <p className="hero-panel__lead">
          A beloved daughter, sister, wife, mother, and aunty. Her kindness and the love she gave
          continue to live in the people who knew her.
        </p>
        <div className="hero-panel__actions">
          <a
            className="button button--gold"
            href="#candle"
            onClick={() => window.dispatchEvent(new Event('nnenna:write-tribute'))}
          >
            <span aria-hidden="true">✦</span> Write a tribute
          </a>
          <a className="button button--quiet" href="#tributes">
            Read her tributes <span aria-hidden="true">↓</span>
          </a>
        </div>
        <p className="hero-panel__date">
          7 November 2026 <span>·</span> 61 years of light
        </p>
        <ShareActions label="Invite family and friends" />
      </div>
      <figure className="hero-portrait">
        <div className="hero-portrait__image">
          <div className="hero-portrait__photo">
            <img
              src="/memorial-card.png"
              alt="Portrait of Mrs Nnenna, cropped from the family announcement"
            />
          </div>
          <img className="hero-portrait__frame" src="/ornate-gold-photo-frame.png" alt="" />
        </div>
        <figcaption>
          <span>Mrs Nnenna Ugwuji Akani Uwa</span>
          <span>1945 — 2026</span>
        </figcaption>
        <span className="hero-portrait__index" aria-hidden="true">
          01 / 02
        </span>
      </figure>
      <span className="hero-panel__side-note" aria-hidden="true">
        REMEMBER · 2026
      </span>
    </section>
  );
}
