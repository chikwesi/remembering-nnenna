import { useEffect, useLayoutEffect, useState } from 'preact/hooks';
import { CanvasLightField } from './CanvasLightField.jsx';
import { CandleSection } from './CandleSection.jsx';
import { lightMemorialStar } from '../lib/memorial.js';
import { supabase } from '../lib/supabase.js';

export function MemorySky({ tributes, onLightCreated, initialTributeId }) {
  const [count, setCount] = useState(null);
  const [writing, setWriting] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [zoom, setZoom] = useState(1);
  const [lighting, setLighting] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!initialTributeId) return;
    const tribute = tributes.find((item) => String(item.id) === String(initialTributeId));
    if (tribute) {
      setSelected(tribute);
      setWriting(false);
    }
  }, [initialTributeId, tributes]);
  const selectedIndex = tributes.findIndex(
    (tribute) => String(tribute.id) === String(selected?.id),
  );
  const matches = search.trim()
    ? tributes
        .filter((tribute) =>
          `${tribute.name} ${tribute.relationship || ''} ${tribute.message}`
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
        )
        .slice(0, 6)
    : [];

  async function lightCandle() {
    if (lighting) return;
    setLighting(true);
    const { id, error } = await lightMemorialStar();
    setLighting(false);
    if (error) setNotice('Your light could not be saved. Please try again.');
    else {
      onLightCreated?.(id);
      setNotice('A star is shining for Nnenna.');
    }
  }

  useLayoutEffect(() => {
    let active = true;
    async function refresh() {
      if (!supabase) return;
      try {
        const { count: total, error } = await supabase
          .from('candles')
          .select('*', { count: 'exact', head: true });
        if (active && !error && total != null) setCount(total);
      } catch (error) {
        console.warn('Could not refresh the memorial light count.', error);
      }
    }
    refresh();
    window.addEventListener('nnenna:candle-lit', refresh);
    const channel = supabase
      ?.channel('memorial-sky-count')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'candles' }, refresh)
      .subscribe((status, error) => {
        if (error) console.warn('Sky realtime connection:', status, error.message);
        if (status === 'SUBSCRIBED') refresh();
      });
    return () => {
      active = false;
      window.removeEventListener('nnenna:candle-lit', refresh);
      if (channel) supabase?.removeChannel(channel);
    };
  }, []);

  return (
    <main className="memory-sky">
      <CanvasLightField
        className="sky-canvas"
        tributes={tributes}
        memoryMode
        selectedId={selected?.id}
        zoom={zoom}
        onSelect={(tribute) => {
          setSelected(tribute);
          setWriting(false);
        }}
      />
      <div className="sky-top">
        <a href="#top">Back to the memorial</a>
        <span>Her light remains</span>
        <label className="sky-search">
          <input
            aria-label="Search tributes"
            value={search}
            onInput={(event) => setSearch(event.currentTarget.value)}
            placeholder="Find a tribute by name or words"
          />
        </label>
      </div>
      <div className="sky-content">
        <div className="sky-intro">
          <h1>
            Nnenna Ugwuji
            <br />
            Akani Uwa
          </h1>
          <p className="sky-meta">61 years of light · 2026</p>
          <p className="sky-count">
            {count == null ? 'A sky of remembrance' : `${count.toLocaleString()} lights`} ·{' '}
            {tributes.length} tributes
          </p>
          {matches.length > 0 && (
            <div className="sky-results" aria-label="Tribute search results">
              {matches.map((tribute) => (
                <button
                  type="button"
                  key={tribute.id}
                  onClick={() => {
                    setSelected(tribute);
                    setWriting(false);
                    setSearch('');
                  }}
                >
                  {tribute.anonymous || !tribute.name ? 'Anonymous' : tribute.name} ·{' '}
                  {tribute.relationship || 'Memory'}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            className="sky-action"
            onClick={() => {
              setWriting(true);
              setSelected(null);
            }}
          >
            <span aria-hidden="true">✦</span> Leave a memory for Nnenna
          </button>
        </div>
        <div className={`sky-panel${writing ? ' sky-panel--writing' : ''}`}>
          {writing ? (
            <>
              <div className="sky-panel-heading">
                <span>Leave a memory</span>
                <button type="button" onClick={() => setWriting(false)}>
                  Close
                </button>
              </div>
              <CandleSection embedded onLightCreated={onLightCreated} />
            </>
          ) : selected ? (
            <div className="sky-memory">
              <div className="sky-panel-heading">
                <span>A light in her memory</span>
                <button type="button" onClick={() => setSelected(null)}>
                  Close
                </button>
              </div>
              {selected.title && <h2 className="sky-memory__title">{selected.title}</h2>}
              <blockquote>“{selected.message}”</blockquote>
              <p>
                {selected.anonymous || !selected.name ? 'Anonymous' : selected.name}
                {selected.relationship ? ` · ${selected.relationship}` : ''}
              </p>
              <div className="sky-reader-controls">
                <button
                  type="button"
                  onClick={() =>
                    setSelected(tributes[(selectedIndex - 1 + tributes.length) % tributes.length])
                  }
                >
                  Previous memory
                </button>
                <span>
                  {selectedIndex + 1} / {tributes.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSelected(tributes[(selectedIndex + 1) % tributes.length])}
                >
                  Next memory
                </button>
              </div>
            </div>
          ) : (
            <div className="sky-prompt">
              <p>Brighter stars hold a written tribute.</p>
              <span>Click one to read their words.</span>
            </div>
          )}
        </div>
      </div>
      <div className="sky-bottom">
        <div className="sky-footer-actions">
          <button
            type="button"
            className="sky-light-button"
            onClick={lightCandle}
            disabled={lighting}
          >
            {lighting ? 'Lighting…' : 'Light a star'}
          </button>
          <a className="sky-read-link" href="#read/continuous">
            Read all tributes
          </a>
        </div>
        <div className="sky-memory-links">
          {tributes.slice(0, 5).map((tribute) => (
            <button
              type="button"
              key={tribute.id}
              onClick={() => {
                setSelected(tribute);
                setWriting(false);
              }}
              aria-label={`Read a memory from ${tribute.anonymous || !tribute.name ? 'Anonymous' : tribute.name}`}
            >
              ✦
            </button>
          ))}
        </div>
        <span role="status">{notice || 'Click a light to open a memory'}</span>
        <div className="sky-zoom">
          <button
            type="button"
            onClick={() => setZoom((value) => Math.min(1.8, value + 0.2))}
            aria-label="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom((value) => Math.max(0.8, value - 0.2))}
            aria-label="Zoom out"
          >
            −
          </button>
        </div>
      </div>
    </main>
  );
}
