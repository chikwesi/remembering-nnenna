export function Header() {
  return (
    <header className="site-header">
      <a className="site-brand" href="#top" aria-label="Nnenna's memorial home">
        <span className="site-brand__star" aria-hidden="true">
          ✦
        </span>
        <span>Her light remains</span>
      </a>
      <nav className="site-nav" aria-label="Memorial sections">
        <a href="#story">Her life</a>
        <a href="#service">Service</a>
        <a href="#tributes">Tributes</a>
        <a href="#candle">Light a star</a>
      </nav>
      <a className="header-book-link" href="#read">
        Open the book <span aria-hidden="true">↗</span>
      </a>
    </header>
  );
}
