import { useEffect, useState } from 'preact/hooks';
import { supabase } from '../lib/supabase.js';

const DISPLAY_LIMIT = 24;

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
        <span className="ambient-flame" key={index} style={{ '--flame-index': index }} />
      ))}
    </div>
  );
}
