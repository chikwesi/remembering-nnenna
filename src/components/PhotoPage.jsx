import photos from '../lib/programmePhotos.json';
import { useEffect, useRef, useState } from 'preact/hooks';
import { CanvasLightField } from './CanvasLightField.jsx';

export function PhotoPage() {
  const dialog = useRef(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [caption, setCaption] = useState(null);
  const scroller = useRef(null);
  const items = useRef([]);
  const thumbnailRail = useRef(null);
  const [progress, setProgress] = useState(0);
  const move = (step) => seek((index + step + photos.length) % photos.length);
  function seek(target, smooth = true) {
    const element = items.current[target];
    if (element && scroller.current)
      scroller.current.scrollTo({
        top: element.offsetTop,
        behavior:
          smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant',
      });
  }
  function updateScroll() {
    const height = scroller.current.clientHeight;
    let nearest = 0;
    let best = Infinity;
    items.current.forEach((element, i) => {
      if (!element) return;
      const distance = (element.offsetTop - scroller.current.scrollTop) / height;
      if (Math.abs(distance) < best) {
        best = Math.abs(distance);
        nearest = i;
      }
      element.style.setProperty(
        '--photo-scale',
        String(1 - Math.min(Math.abs(distance), 1) * 0.15),
      );
    });
    setIndex(nearest);
    setProgress(
      (scroller.current.scrollTop / Math.max(1, scroller.current.scrollHeight - height)) *
        (photos.length - 1),
    );
  }
  function open(index, play = false) {
    setIndex(index);
    setProgress(index);
    setPlaying(play);
    dialog.current.showModal();
    requestAnimationFrame(() => seek(index, false));
  }
  useEffect(() => {
    const rail = thumbnailRail.current;
    const active = rail?.querySelector('[aria-current="true"]');
    if (!rail || !active) return;
    const bounds = active.getBoundingClientRect();
    const viewport = rail.getBoundingClientRect();
    if (bounds.top < viewport.top + 16 || bounds.bottom > viewport.bottom - 16) {
      rail.scrollTo({
        top: rail.scrollTop + bounds.top - viewport.top - rail.clientHeight / 2 + bounds.height / 2,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    }
  }, [index]);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => seek((index + 1) % photos.length), 5000);
    return () => clearInterval(timer);
  }, [playing, index]);
  return (
    <section className="photo-page section-wrap" id="gallery">
      <div className="photo-heading">
        <p className="eyebrow">Moments we keep</p>
        <h2>A life, held in pictures.</h2>
        <p>Photographs of Nnenna and the people who shared her life.</p>
        <button className="button button--gold" onClick={() => open(0, true)}>
          Play slideshow
        </button>
      </div>
      <div className="photo-gallery" aria-label="Photographs of Mrs Nnenna">
        {photos.map((photo, photoIndex) => (
          <figure className="photo-gallery__item" key={photo.src}>
            <button
              className="gallery-image-button"
              onClick={() => open(photoIndex)}
              aria-label={`View photograph ${photoIndex + 1}`}
            >
              <img src={photo.src} alt={photo.alt} loading="lazy" />
            </button>
            {photo.caption && (
              <>
                <button
                  className="gallery-caption-toggle"
                  aria-expanded={caption === photo.src}
                  aria-label={caption === photo.src ? 'Hide caption' : 'View caption'}
                  onClick={() => setCaption(caption === photo.src ? null : photo.src)}
                >
                  <svg
                    className="gallery-caption-toggle__icon"
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.6"
                    aria-hidden="true"
                  >
                    <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                  <span>{caption === photo.src ? 'Hide caption' : 'View caption'}</span>
                </button>
                <figcaption className={caption === photo.src ? 'is-visible' : ''}>
                  {photo.caption}
                </figcaption>
              </>
            )}
          </figure>
        ))}
      </div>
      <dialog
        className="gallery-viewer"
        ref={dialog}
        onClose={() => setPlaying(false)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') move(1);
          if (event.key === 'ArrowLeft') move(-1);
        }}
        aria-label="Photograph slideshow"
      >
        <CanvasLightField className="memorial-page__stars" />
        <div className="gallery-viewer__controls">
          <span>
            {index + 1} / {photos.length}
          </span>
          <button
            className="viewer-icon"
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            onClick={() => setPlaying(!playing)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              {playing ? (
                <path fill="currentColor" d="M6 4h4v16H6zm8 0h4v16h-4z" />
              ) : (
                <path fill="currentColor" d="M7 3v18l15-9z" />
              )}
            </svg>
          </button>
          <button
            className="viewer-icon"
            aria-label="Close slideshow"
            onClick={() => dialog.current.close()}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="m5 5 14 14M19 5 5 19" stroke="currentColor" stroke-width="1.8" />
            </svg>
          </button>
        </div>
        <div
          className="constellation-stage reference-scroll"
          ref={scroller}
          onScroll={updateScroll}
          onWheel={() => setPlaying(false)}
          onTouchStart={() => setPlaying(false)}
        >
          {photos.map((photo, i) => {
            return (
              <figure
                key={photo.src}
                className="reference-photo"
                style={{
                  '--depth-width': `${[100, 86, 94, 82, 98][i % 5]}%`,
                  '--depth-x': `${[0, 3, -2, 5, -3][i % 5]}%`,
                  zIndex: index === i ? 10 : 1 + (i % 3),
                }}
                ref={(element) => {
                  items.current[i] = element;
                }}
              >
                <img src={photo.src} alt={photo.alt} />
              </figure>
            );
          })}
        </div>
        <nav className="reference-thumbnails" ref={thumbnailRail} aria-label="Photograph positions">
          {photos.map((photo, i) => (
            <button
              key={photo.src}
              style={{
                '--stack-x': `${[0, 13, -9, 7, -5][i % 5]}px`,
                '--stack-size': `${[100, 82, 93, 78, 88][i % 5]}%`,
                zIndex: index === i ? 30 : 1 + (i % 5),
              }}
              aria-label={`Go to photograph ${i + 1}`}
              aria-current={index === i ? 'true' : undefined}
              onClick={() => {
                setPlaying(false);
                seek(i);
              }}
            >
              <img src={photo.src} alt="" />
            </button>
          ))}
        </nav>
        <label className="constellation-position">
          Scroll
          <input
            type="range"
            min="0"
            max={photos.length - 1}
            step="0.01"
            value={progress}
            aria-label="Photograph position"
            onInput={(event) => {
              setPlaying(false);
              setProgress(Number(event.currentTarget.value));
              const value = Number(event.currentTarget.value);
              scroller.current.scrollTop =
                (value / (photos.length - 1)) *
                (scroller.current.scrollHeight - scroller.current.clientHeight);
            }}
          />
        </label>
        <div className="gallery-viewer__navigation">
          <button onClick={() => move(-1)}>← Previous</button>
          <button onClick={() => move(1)}>Next →</button>
        </div>
      </dialog>
      <a className="dedicated-back" href="#top">
        Return to the memorial
      </a>
    </section>
  );
}
