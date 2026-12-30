export function Header() {
  const gallery = location.hash === '#gallery';
  return (
    <header className="site-header">
      <a className="site-brand" href="#top" aria-label="Nnenna's memorial home">
        <span className="site-brand__star" aria-hidden="true">
          ✦
        </span>
        <span>In loving memory</span>
      </a>
      <nav className="site-nav" aria-label="Memorial sections">
        <a href="#story">Her life</a>
        <a href="#service">Service</a>
        <a href="#read">Tributes</a>
        <a href="#candle">
          <svg
            className="mobile-nav-icon"
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2.5 14.4 9l6.6.2-5.2 4.1 1.8 6.4L12 16l-5.6 3.7 1.8-6.4L3 9.2 9.6 9 12 2.5Z" />
          </svg>
          <span>Light a star</span>
        </a>
        <a
          href="#gallery"
          className="site-nav__gallery"
          aria-label="Gallery"
          aria-current={gallery ? 'page' : undefined}
        >
          <svg
            className="site-nav__icon"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="8.5" cy="9.5" r="1.5" />
            <path d="m21 16-5-5-8 8" />
          </svg>
          <span>Gallery</span>
        </a>
      </nav>
      {
        <a className="header-book-link" href="#read" aria-label="Open the book">
          <svg
            className="mobile-nav-icon"
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M12 6.5C10.3 5.2 8 4.5 4.5 4.5v13c3.5 0 5.8.7 7.5 2 1.7-1.3 4-2 7.5-2v-13c-3.5 0-5.8.7-7.5 2Z" />
            <path d="M12 6.5v13" />
          </svg>
          <span>Open the book</span>
          <span className="header-book-link__arrow" aria-hidden="true">
            ↗
          </span>
        </a>
      }
    </header>
  );
}
