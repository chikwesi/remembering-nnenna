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
        {gallery ? (
          <a href="#top">Home</a>
        ) : (
          <>
            <a href="#story">Her life</a>
            <a href="#service">Service</a>
          </>
        )}
        <a href="#read">Tributes</a>
        <a href="#candle">Light a star</a>
        <a href="#gallery" aria-current={gallery ? 'page' : undefined}>
          Gallery
        </a>
      </nav>
      {!gallery && (
        <a className="header-book-link" href="#read">
          Open the book <span aria-hidden="true">↗</span>
        </a>
      )}
    </header>
  );
}
