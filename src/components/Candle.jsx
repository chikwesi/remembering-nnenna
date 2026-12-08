export function Candle({ count, displayLimit, onLight, lit, pending, shared, error, atLimit }) {
  return (
    <div className="candle-visual">
      <div className="halo" aria-hidden="true" />
      <div
        className="candle fallback-candle"
        role="img"
        aria-label="A softly flickering remembrance candle"
      >
        <div className="flame" aria-hidden="true">
          <i />
        </div>
        <div className="wick" aria-hidden="true" />
        <div className="wax" aria-hidden="true">
          <span>✦</span>
        </div>
      </div>
      <div className="candle-shadow" aria-hidden="true" />
      <div className="candle-action">
        <button
          className="gold-button"
          type="button"
          onClick={onLight}
          disabled={lit || pending || atLimit}
        >
          {pending
            ? 'Lighting…'
            : atLimit
              ? 'All candles are lit'
              : lit
                ? 'Candle lit'
                : 'Light a candle'}{' '}
          <span>✦</span>
        </button>
        <p className="candle-count" aria-live="polite">
          <strong>{count ?? '—'}</strong>{' '}
          {shared
            ? `${count === 1 ? 'candle' : 'candles'} lit in her memory`
            : `${count === 1 ? 'candle' : 'candles'} lit on this device`}
        </p>
        {count > 0 && (
          <div className="candle-lights" aria-hidden="true">
            {Array.from({ length: Math.min(count, displayLimit) }, (_, index) => (
              <span className="candle-light" key={index} />
            ))}
          </div>
        )}
        {count > displayLimit && (
          <p className="candle-scope">
            Showing {displayLimit} lights of {count} candles.
          </p>
        )}
        {!shared && <p className="candle-scope">A community candle count is coming soon.</p>}
        {error && (
          <p className="candle-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
