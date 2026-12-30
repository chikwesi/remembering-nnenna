import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { gsap } from 'gsap';
import { supabase } from '../lib/supabase.js';
import { lightMemorialStar } from '../lib/memorial.js';
import { looksLikeSpam, MAX_MESSAGE, validateTribute } from '../lib/security.js';

export function CandleSection({ onLightCreated, embedded = false }) {
  const [lightStar, setLightStar] = useState(true);
  const [addTribute, setAddTribute] = useState(false);
  const [anonymous, setAnonymous] = useState(false);
  const [messageLength, setMessageLength] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [startedAt] = useState(Date.now());
  const [preview, setPreview] = useState(null);
  const [pending, setPending] = useState(false);
  const formRef = useRef(null);
  const savedCandleId = useRef(null);
  const panelRef = useRef(null);
  const panelOrigin = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef(null);

  useLayoutEffect(() => {
    if (!expanded || !panelOrigin.current || !panelRef.current) return;
    const panel = panelRef.current;
    const origin = panelOrigin.current;
    gsap.set(panel, {
      position: 'fixed',
      top: origin.top,
      left: origin.left,
      width: origin.width,
      height: origin.height,
      zIndex: 80,
      margin: 0,
    });
    gsap.to(panel, {
      top: 0,
      left: 0,
      width: window.innerWidth,
      height: window.visualViewport?.height ?? window.innerHeight,
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.62,
      ease: 'power3.inOut',
      onComplete: () => panel.focus({ preventScroll: true }),
    });
    return () => gsap.killTweensOf(panel);
  }, [expanded]);

  function openTributeForm() {
    if (!panelRef.current || expanded) return;
    panelOrigin.current = panelRef.current.getBoundingClientRect();
    setLightStar(true);
    setAddTribute(true);
    setExpanded(true);
  }

  useEffect(() => {
    const handleWriteTribute = () => openTributeForm();
    window.addEventListener('nnenna:write-tribute', handleWriteTribute);
    return () => window.removeEventListener('nnenna:write-tribute', handleWriteTribute);
  }, [expanded]);

  function closeTributeForm() {
    const panel = panelRef.current;
    const origin = panelOrigin.current;
    if (!panel || !origin || !expanded) {
      setAddTribute(false);
      setExpanded(false);
      return;
    }
    gsap.killTweensOf(panel);
    gsap.to(panel, {
      top: origin.top,
      left: origin.left,
      width: origin.width,
      height: origin.height,
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.48,
      ease: 'power2.inOut',
      onComplete: () => {
        gsap.set(panel, { clearProps: 'position,top,left,width,height,zIndex,margin' });
        setAddTribute(false);
        setExpanded(false);
      },
    });
  }

  async function submitSelections(tribute) {
    if (pending) return;
    setPending(true);
    setError('');
    setStatus('');
    const includeLight = lightStar || Boolean(tribute);
    let candleId = includeLight ? savedCandleId.current : null;
    let stage = 'light';

    try {
      if (includeLight && !candleId) {
        const result = await lightMemorialStar();
        if (result.error || !result.id) throw result.error || new Error('Light was not saved.');
        candleId = result.id;
        savedCandleId.current = candleId;
        onLightCreated?.(candleId);
      }

      if (tribute) {
        stage = 'tribute';
        if (!supabase) throw new Error('Supabase is not configured.');
        const { error: submitError } = await supabase
          .from('tributes')
          .insert({ ...tribute, candle_id: candleId, approved: true });
        if (submitError) throw submitError;
      }
    } catch {
      setError(
        stage === 'light'
          ? 'Your star could not be saved. Please try again.'
          : candleId
            ? 'Your star is lit, but the tribute could not be sent. Please try again.'
            : 'Your tribute could not be sent. Please try again.',
      );
      setPending(false);
      return;
    }

    if (formRef.current) formRef.current.reset();
    savedCandleId.current = null;
    setLightStar(true);
    setAnonymous(false);
    setMessageLength(0);
    setPreview(null);
    setPending(false);
    dialog.current?.close();
    closeTributeForm();
    setStatus(
      tribute
        ? candleId
          ? 'Your star is lit. Your tribute is now in the book.'
          : 'Your tribute is now in the book.'
        : 'A star is shining for Nnenna.',
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!lightStar && !addTribute) {
      setError('Choose a light, a tribute, or both before continuing.');
      return;
    }
    if (!addTribute) {
      submitSelections(null);
      return;
    }

    const values = Object.fromEntries(new FormData(formRef.current));
    if (looksLikeSpam(values, startedAt)) {
      setError('Please take a moment to review your tribute, then try again.');
      return;
    }
    const result = validateTribute(values);
    if (result.error) {
      setError(result.error);
      return;
    }
    setError('');
    setPreview(result.value);
    dialog.current?.showModal();
  }

  return (
    <section
      className={`candle-section section-wrap${embedded ? ' candle-section--embedded' : ''}`}
      id={embedded ? undefined : 'candle'}
      data-reveal={embedded ? undefined : true}
    >
      <form
        ref={formRef}
        className={`memorial-light-form${embedded ? ' memorial-light-form--embedded' : ''}`}
        onSubmit={handleSubmit}
        aria-describedby={embedded ? undefined : 'memorial-form-note'}
      >
        {!embedded && (
          <div className="candle-copy">
            <p className="eyebrow">A small gesture, held together</p>
            <h2>
              Light a star
              <br />
              <em>for her memory.</em>
            </h2>
            <p>Leave a light among the stars and share a few words of love for Nnenna.</p>
            <p id="memorial-form-note" className="candle-display-note">
              Each light and every memory keeps her story shining.
            </p>
            <a className="text-button candle-sky-link" href="#sky">
              See the full sky of lights
            </a>
          </div>
        )}

        <div
          ref={panelRef}
          className={`tribute-step${embedded ? ' tribute-step--embedded' : ''}${expanded ? ' is-expanded' : ''}`}
          tabIndex={-1}
          aria-label="Light a star or write a tribute"
        >
          {expanded && (
            <button
              className="tribute-step__close"
              type="button"
              onClick={closeTributeForm}
              aria-label="Return to the memorial page"
            >
              Return to the memorial
            </button>
          )}
          <p className="eyebrow">Your remembrance</p>
          <h3>Choose how you’d like to remember her.</h3>
          <div className="remembrance-options">
            <label className="remembrance-option">
              <input
                type="checkbox"
                checked={lightStar}
                disabled={addTribute}
                onChange={(event) => setLightStar(event.currentTarget.checked)}
              />
              <span className="remembrance-option__copy">
                <strong>Light a star</strong>
                <small>
                  {addTribute
                    ? 'This star will be linked to your tribute.'
                    : 'Add a light to the sky, and keep her memory shining.'}
                </small>
              </span>
            </label>
            <label className="remembrance-option">
              <input
                type="checkbox"
                checked={addTribute}
                onChange={(event) =>
                  event.currentTarget.checked ? openTributeForm() : closeTributeForm()
                }
              />
              <span className="remembrance-option__copy">
                <strong>Add a tribute</strong>
                <small>Share a few words in her memory; every tribute lights a star.</small>
              </span>
            </label>
          </div>

          {addTribute && (
            <div className="tribute-form-fields">
              <label className="anonymous-choice">
                <input
                  type="checkbox"
                  name="anonymous"
                  checked={anonymous}
                  onChange={(event) => setAnonymous(event.currentTarget.checked)}
                />
                Keep my tribute anonymous
              </label>
              <label>
                Your name {!anonymous && <span>(required)</span>}
                <input
                  name="name"
                  maxLength="80"
                  required={!anonymous}
                  disabled={anonymous}
                  placeholder="How should we sign your page?"
                />
              </label>
              <label>
                Your relationship <span>(optional)</span>
                <input
                  name="relationship"
                  maxLength="80"
                  disabled={anonymous}
                  placeholder="Family, friend, neighbour…"
                />
              </label>
              <label>
                Your memory
                <input
                  name="title"
                  maxLength="160"
                  placeholder="A title for your tribute (optional)"
                  aria-label="Tribute title"
                />
                <textarea
                  name="message"
                  required
                  minLength="2"
                  maxLength={MAX_MESSAGE}
                  rows="5"
                  placeholder="Write a memory, a prayer, or a few words of love…"
                  aria-describedby="tribute-character-limit"
                  onInput={(event) =>
                    setMessageLength(Array.from(event.currentTarget.value).length)
                  }
                />
              </label>
              <p id="tribute-character-limit" className="form-note">
                {messageLength} / {MAX_MESSAGE} characters. Your tribute will appear in the book.
              </p>
              <label className="honeypot" aria-hidden="true">
                Website
                <input name="website" tabIndex="-1" autoComplete="off" />
              </label>
            </div>
          )}

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {status && (
            <p className="success-message" role="status">
              {status}
            </p>
          )}
          <button className="gold-button remembrance-submit" type="submit" disabled={pending}>
            {pending ? 'Sending…' : addTribute ? 'Light and send tribute' : 'Light a star'}
          </button>
        </div>
      </form>

      <dialog
        className="tribute-preview"
        ref={dialog}
        onClose={() => setPreview(null)}
        aria-labelledby="preview-title"
      >
        <p className="eyebrow">Before you send</p>
        <h3 id="preview-title">Review your tribute</h3>
        <p className="preview-copy">
          {lightStar
            ? 'Confirm to light your star and share this tribute in the book.'
            : 'Confirm to share your tribute in the book.'}
        </p>
        {preview?.title && <h4>{preview.title}</h4>}
        <blockquote>{preview?.message}</blockquote>
        <p className="preview-signature">
          {preview?.anonymous || !preview?.name
            ? 'Anonymous'
            : `${preview.name}${preview.relationship ? ` · ${preview.relationship}` : ''}`}
        </p>
        <div className="preview-actions">
          <button type="button" className="outline-button" onClick={() => dialog.current?.close()}>
            Edit choices
          </button>
          <button
            type="button"
            className="gold-button"
            disabled={pending}
            onClick={() => submitSelections(preview)}
          >
            {pending ? 'Sending…' : 'Confirm and send'}
          </button>
        </div>
      </dialog>
    </section>
  );
}
