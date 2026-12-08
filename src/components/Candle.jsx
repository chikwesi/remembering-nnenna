import { useEffect, useRef, useState } from 'preact/hooks';

export function Candle({ count, displayLimit, onLight, lit, pending, shared, error }) {
  const modelRef = useRef(null);
  const [modelReady, setModelReady] = useState(false);

  useEffect(() => {
    const model = modelRef.current;
    if (!model) return;
    let active = true;
    const onLoad = () => active && setModelReady(true);
    model.addEventListener('load', onLoad);
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        try {
          await import('@google/model-viewer');
        } catch {
          // Keep the locally drawn candle visible if WebGL cannot load.
        }
      },
      { rootMargin: '300px' },
    );
    observer.observe(model);
    return () => {
      active = false;
      observer.disconnect();
      model.removeEventListener('load', onLoad);
    };
  }, []);

  return (
    <div className="candle-visual">
      <div className="halo" aria-hidden="true" />
      <model-viewer
        ref={modelRef}
        className={`candle-model ${modelReady ? 'is-ready' : ''}`}
        src="/pillar-candle.glb"
        alt="An ivory wax pillar candle with a modeled wick"
        camera-controls
        disable-zoom
        camera-orbit="0deg 75deg 120%"
        shadow-intensity="0.8"
        exposure="1.25"
        interaction-prompt="none"
      />
      {modelReady && <div className="model-flame" aria-hidden="true" />}
      {!modelReady && (
        <div className="candle fallback-candle" aria-hidden="true">
          <div className="flame">
            <i />
          </div>
          <div className="wick" />
          <div className="wax">
            <span>✦</span>
          </div>
        </div>
      )}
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
