export function Candle({ count, onLight, lit }) {
  return (
    <div className="candle-visual" role="img" aria-label="A softly flickering remembrance candle">
      <div className="halo" />
      <div className="candle fallback-candle">
        <div className="flame">
          <i />
        </div>
        <div className="wick" />
        <div className="wax">
          <span>✦</span>
        </div>
      </div>
      <div className="candle-shadow" />
      <div className="candle-action">
        <button className="gold-button" onClick={onLight} disabled={lit}>
          {lit ? 'Candle lit' : 'Light a candle'} <span>✦</span>
        </button>
        <p className="candle-count">
          <strong>{count}</strong> candles are glowing in her memory
        </p>
      </div>
    </div>
  );
}
