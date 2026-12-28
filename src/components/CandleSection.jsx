import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { gsap } from 'gsap';
import { supabase } from '../lib/supabase.js';
import { lightMemorialStar } from '../lib/memorial.js';
import { looksLikeSpam, MAX_MESSAGE, validateTribute } from '../lib/security.js';

export function CandleSection({ onLightCreated }) {
  const [lightStar, setLightStar] = useState(true);
  const [addTribute, setAddTribute] = useState(false);
  const [anonymous, setAnonymous] = useState(true);
  const [messageLength, setMessageLength] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [startedAt] = useState(Date.now());
  const [preview, setPreview] = useState(null);
  const [pending, setPending] = useState(false);
  const formRef = useRef(null);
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
      height: window.innerHeight,
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.62,
      ease: 'power3.inOut',
      onComplete: () => panel.focus({ preventScroll: true }),
    });
    return () => gsap.killTweensOf(panel);
  }, [expanded]);

  function openTributeForm() {
    if (!panelRef.current || expanded) return;
    panelOrigin.current = panelRef.current.getBoundingClientRect();
    setAddTribute(true);
    setExpanded(true);
  }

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
    let candleId = null;

    if (lightStar) {
      const result = await lightMemorialStar();
      if (result.error || !result.id) {
        setError('Your star could not be saved. Please try again.');
        setPending(false);
        return;
      }
      candleId = result.id;
      onLightCreated?.(candleId);
    }

    if (tribute) {
      if (!supabase) {
        setError('The family review form is not connected yet. Your star was saved if selected.');
        setPending(false);
        return;
      }
      const { error: submitError } = await supabase
        .from('tributes')
        .insert({ ...tribute, candle_id: candleId, approved: false });
      if (submitError) {
        setError(
          candleId
            ? 'Your star is lit, but the tribute could not be sent. Please try again.'
            : 'Your tribute could not be sent. Please try again.',
        );
        setPending(false);
        return;
      }
    }

    if (formRef.current) formRef.current.reset();
    setLightStar(true);
    setAnonymous(true);
    setMessageLength(0);
    setPreview(null);
    setPending(false);
    dialog.current?.close();
    closeTributeForm();
    setStatus(
      tribute
        ? candleId
          ? 'Your star is lit. Your tribute is with the family for review.'
          : 'Your tribute is with the family for review.'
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
    <section className="candle-section section-wrap" id="candle" data-reveal>
      <form
        ref={formRef}
        className="memorial-light-form"
        onSubmit={handleSubmit}
        aria-describedby="memorial-form-note"
      >
        <div className="candle-copy">
          <p className="eyebrow">A small gesture, held together</p>
          <h2>
            Light a star
            <br />
            <em>for her memory.</em>
          </h2>
          <p>
            Add your light to the sky. If you wish, include a few words for the family to review.
          </p>
          <p id="memorial-form-note" className="candle-display-note">
            Stars appear in the background as they are lit. Written tributes stay private until
            approved.
          </p>
          <a className="text-button candle-sky-link" href="#sky">
            See the full sky of lights
          </a>
        </div>

        <div
          ref={panelRef}
          className={`tribute-step${expanded ? ' is-expanded' : ''}`}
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
                onChange={(event) => setLightStar(event.currentTarget.checked)}
              />
              <span className="remembrance-option__copy">
                <strong>Light a star</strong>
                <small>Add an anonymous light to the shared sky.</small>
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
                <small>Share a few words in her memory.</small>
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
                Your name <span>(optional)</span>
                <input
                  name="name"
                  maxLength="80"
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
                {messageLength} / {MAX_MESSAGE} characters. Your words and chosen name stay private
                until approved.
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
            {pending
              ? 'Sending…'
              : lightStar && addTribute
                ? 'Light and send tribute'
                : addTribute
                  ? 'Send tribute for review'
                  : lightStar
                    ? 'Light a star'
                    : 'Choose an option'}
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
            ? 'Confirm to light your star and send this tribute to the family for review.'
            : 'The family will review this before it appears in the book.'}
        </p>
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
