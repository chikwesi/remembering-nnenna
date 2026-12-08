import { useEffect, useState } from 'preact/hooks';
import { supabase } from '../lib/supabase.js';
import { TributeCard } from './TributeCard.jsx';

const fallbackTributes = [
  {
    name: 'Adaeze',
    relationship: 'Niece',
    message:
      'Aunty Nnenna had a way of making you feel seen. I will always carry her warmth, her laughter, and the way she called my name.',
    created_at: '2026-11-22',
  },
  {
    name: 'Chinedu',
    relationship: 'Family friend',
    message:
      'May the beautiful memories of her kindness be a blessing to everyone who had the joy of knowing her. Rest well, ma.',
    created_at: '2026-11-18',
  },
  {
    name: 'The Alichi family',
    relationship: 'With love',
    message:
      'She gave generously, listened deeply, and loved without keeping count. Her light is still with us, in every room we enter together.',
    created_at: '2026-11-12',
  },
];

export function Tributes() {
  const [tributes, setTributes] = useState(fallbackTributes);
  const [shown, setShown] = useState(3);
  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('tributes')
      .select('name,relationship,message,created_at')
      .eq('approved', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data?.length) setTributes(data);
      });
  }, []);
  return (
    <section className="tributes section-wrap" id="tributes">
      <img className="floral floral-tribute" src="/floral-corner.png" alt="" aria-hidden="true" />
      <div className="section-heading">
        <div>
          <p className="eyebrow">From the book</p>
          <h2>Words left with love</h2>
        </div>
        <div className="chapter-label">
          <span>02</span>
          <span>Tributes</span>
        </div>
      </div>
      <div className="tribute-grid">
        {tributes.slice(0, shown).map((tribute) => (
          <TributeCard key={`${tribute.name}-${tribute.created_at}`} tribute={tribute} />
        ))}
      </div>
      <div className="center-action">
        <button className="outline-button" onClick={() => setShown((value) => value + 3)}>
          Read more tributes
        </button>
      </div>
    </section>
  );
}
