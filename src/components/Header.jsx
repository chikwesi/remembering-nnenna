export function Header() {
  return (
    <header className="topbar">
      <a className="brand" href="#top">
        <span className="brand-mark">✦</span>
        <span>her light remains</span>
      </a>
      <nav aria-label="Main navigation">
        <a href="#story">Her story</a>
        <a href="#service">Service details</a>
        <a href="#tributes">Tributes</a>
        <a href="#candle">Candle room</a>
        <a href="#gallery">Photographs</a>
      </nav>
      <a className="outline-button" href="#tribute-form">
        Write in the book
      </a>
    </header>
  );
}
