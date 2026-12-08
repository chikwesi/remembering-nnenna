import { useState } from 'preact/hooks';
import { supabase } from '../lib/supabase.js';
import { Candle } from './Candle.jsx';

export function CandleSection() {
  const [count, setCount] = useState(128);
  const [lit, setLit] = useState(false);
  async function lightCandle() {
    if (lit) return;
    setLit(true);
    setCount((value) => value + 1);
    if (supabase) await supabase.from('candles').insert({});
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
      </div>
      <Candle count={count} onLight={lightCandle} lit={lit} />
    </section>
  );
}
