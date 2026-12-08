export function Candle({ count, displayLimit, onLight, lit, pending, shared, error }) {
  return (
    <div className="candle-visual">
      <div className="halo" aria-hidden="true" />
      <div
        className="candle fallback-candle"
        role="img"
        aria-label="A softly flickering remembrance candle"
      >
        {/* Flame silhouette adapted from Tabler Icons' MIT-licensed flame icon. */}
        <svg className="flame-svg" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 10.941c2.333-3.308.167-7.823-1-8.941 0 3.395-2.235 5.299-3.667 6.706C5.903 10.114 5 12 5 14.294 5 17.998 8.134 21 12 21s7-3.002 7-6.706c0-1.712-1.232-4.403-2.333-5.588-2.084 3.353-3.257 3.353-4.667 2.235Z" />
          <path
            className="flame-inner"
            d="M12 20c-2.21 0-4-1.6-4-3.573 0-1.673 1.173-3.142 2.614-4.427-.19 1.285.386 2.525 1.386 3.27.918-.76 1.81-1.716 2.44-2.724.93 1.13 1.56 2.51 1.56 3.88C16 18.4 14.21 20 12 20Z"
          />
        </svg>
        <div className="wick" aria-hidden="true" />
        <div className="wax" aria-hidden="true">
          <span>✦</span>
        </div>
      </div>
      <div className="candle-shadow" aria-hidden="true" />
      <div className="candle-action">
        <button className="gold-button" type="button" onClick={onLight} disabled={lit || pending}>
          {pending ? 'Lighting…' : lit ? 'Candle lit' : 'Light a candle'} <span>✦</span>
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
