import { useEffect, useState } from 'preact/hooks';
import { supabase } from '../lib/supabase.js';
import { Candle } from './Candle.jsx';

const LIT_KEY = 'nnenna-candle-lit';
const MAX_CANDLES = 100;
const DISPLAY_LIMIT = MAX_CANDLES;

function wasLitHere() {
  try {
    return localStorage.getItem(LIT_KEY) === 'true';
  } catch {
    return false;
  }
}

export function CandleSection() {
  const [count, setCount] = useState(supabase ? null : wasLitHere() ? 1 : 0);
  const [lit, setLit] = useState(wasLitHere);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    async function refreshCount() {
      const { count: total, error: readError } = await supabase
        .from('candles')
        .select('*', { count: 'exact', head: true });
      if (!active) return;
      if (readError) setError('The candle count is temporarily unavailable.');
      else {
        setCount(total ?? 0);
        setError('');
      }
    }
    refreshCount();
    const timer = setInterval(refreshCount, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  async function lightCandle() {
    if (lit || pending) return;
    if ((count ?? 0) >= MAX_CANDLES) {
      setError(`The ${MAX_CANDLES} candle places have all been filled.`);
      return;
    }
    setPending(true);
    setError('');
    if (supabase) {
      const { error: writeError } = await supabase.from('candles').insert({});
      if (writeError) {
        setError('Your candle could not be saved. Please try again.');
        setPending(false);
        return;
      }
      const { count: total } = await supabase
        .from('candles')
        .select('*', { count: 'exact', head: true });
      setCount((current) => total ?? (current ?? 0) + 1);
    } else {
      setCount(1);
    }
    setLit(true);
    setPending(false);
    try {
      localStorage.setItem(LIT_KEY, 'true');
    } catch {
      // The current page still records the lit candle.
    }
  }
  return (
    <section className="candle-section section-wrap" id="candle">
      <div className="candle-copy">
        <p className="eyebrow">A small gesture, held together</p>
        <h2>
          Light a candle
          <br />
          <em>for her memory.</em>
        </h2>
        <p>Each flame is a quiet hello. Add yours to the page and see the glow grow.</p>
        <p className="candle-display-note">
          {supabase
            ? `The total keeps growing; the page shows up to ${DISPLAY_LIMIT} candle lights at a time.`
            : 'Your candle stays with this device for now; a shared total is coming soon.'}
        </p>
      </div>
      <Candle
        count={count}
        displayLimit={DISPLAY_LIMIT}
        onLight={lightCandle}
        lit={lit}
        pending={pending}
        shared={Boolean(supabase)}
        error={error}
        atLimit={(count ?? 0) >= MAX_CANDLES}
      />
    </section>
  );
}
