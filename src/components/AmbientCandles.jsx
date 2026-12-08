import { useEffect, useState } from 'preact/hooks';
import { supabase } from '../lib/supabase.js';

const DISPLAY_LIMIT = 24;

function position(index, axis) {
  const seed = Math.sin((index + 1) * (axis === 'x' ? 41.73 : 83.21)) * 43758.5453;
  return Math.round((seed - Math.floor(seed)) * 100);
}

export function AmbientCandles({ className = '' }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;
    async function refresh() {
      if (!supabase) return;
      const { count: total } = await supabase
        .from('candles')
        .select('*', { count: 'exact', head: true });
      if (active) setCount(total ?? 0);
    }
    refresh();
    const handleLit = () => refresh();
    window.addEventListener('nnenna:candle-lit', handleLit);
    const timer = setInterval(refresh, 30000);
    return () => {
      active = false;
      window.removeEventListener('nnenna:candle-lit', handleLit);
      clearInterval(timer);
    };
  }, []);

  return (
    <div className={`ambient-candles ${className}`} aria-hidden="true">
      {Array.from({ length: Math.min(count, DISPLAY_LIMIT) }, (_, index) => (
        <span
          className="ambient-flame"
          key={index}
          style={{
            '--flame-index': index,
            '--flame-x': `${position(index, 'x')}%`,
            '--flame-y': `${position(index, 'y')}%`,
          }}
        />
      ))}
      {Array.from({ length: Math.min(Math.ceil(count / 4), 8) }, (_, index) => (
        <span
          className="ambient-spark"
          key={`spark-${index}`}
          style={{
            '--spark-index': index,
            '--spark-x': `${position(index + 31, 'x')}%`,
            '--spark-y': `${position(index + 31, 'y')}%`,
          }}
        />
      ))}
    </div>
  );
}
