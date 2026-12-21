import { useEffect, useState } from 'preact/hooks';
import { supabase } from '../lib/supabase.js';
import { lightMemorialStar } from '../lib/memorial.js';

const DISPLAY_LIMIT = 24;

export function CandleSection({ onLightCreated }) {
  const [count, setCount] = useState(supabase ? null : 0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [litOnce, setLitOnce] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    async function refreshCount() {
      const { count: total, error: readError } = await supabase
        .from('candles')
        .select('*', { count: 'exact', head: true });
      if (!active) return;
      if (readError) setError('The star count is temporarily unavailable.');
      else {
        setCount(total ?? 0);
        setError('');
      }
    }
    refreshCount();
    const timer = setInterval(refreshCount, 30000);
    const channel = supabase
      .channel('memorial-light-count')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'candles' }, refreshCount)
      .subscribe();
    return () => {
      active = false;
      clearInterval(timer);
      supabase.removeChannel(channel);
    };
  }, []);

  async function lightCandle() {
    if (pending) return;
    setPending(true);
    setError('');
    try {
      if (supabase) {
        const { id, error: writeError } = await lightMemorialStar();
        if (writeError) {
          setError('Your star could not be saved. Please try again.');
          return;
        }
        onLightCreated?.(id);
        setLitOnce(true);
        const { count: total } = await supabase
          .from('candles')
          .select('*', { count: 'exact', head: true });
        setCount((current) => total ?? (current ?? 0) + 1);
      } else {
        setCount((current) => (current ?? 0) + 1);
      }
    } catch {
      setError('Your star could not be saved. Please try again.');
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="candle-section section-wrap" id="candle">
      <div className="candle-copy">
        <p className="eyebrow">A small gesture, held together</p>
        <h2>
          Light a star
          <br />
          <em>for her memory.</em>
        </h2>
        <p>Each flame is a quiet hello. Add yours to the page and see the glow grow.</p>
        <p className="candle-display-note">
          {supabase
            ? `The total keeps growing; this small illustration shows up to ${DISPLAY_LIMIT} accent lights.`
            : 'Stars lit on this device for now; a shared total is coming soon.'}
        </p>
        {litOnce && (
          <p className="candle-confirmation" role="status">
            A star is shining for Nnenna.{' '}
            <a className="text-button" href="#tribute-form">
              Add a tribute (optional)
            </a>
          </p>
        )}
      </div>
      <div className="candle-art" aria-label={`${count ?? 0} lights shared in memory`}>
        <div className="candle-art__lights" aria-hidden="true">
          {Array.from({ length: Math.min(count ?? 0, DISPLAY_LIMIT) }, (_, index) => (
            <span className="candle-art__light" key={index} />
          ))}
        </div>
        <div className="candle-art__controls">
          <button type="button" onClick={lightCandle} disabled={pending}>
            {pending ? 'Lighting…' : 'Light a star'}
          </button>
          <span className="candle-art__count">{count ?? '—'} lights</span>
        </div>
        {error && (
          <p className="candle-art__error" role="status">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
