import { useRef, useState } from 'preact/hooks';
import { supabase } from '../lib/supabase.js';
import { looksLikeSpam, validateTribute } from '../lib/security.js';

export function TributeForm({ lightId }) {
  const [status, setStatus] = useState('');
  const [startedAt] = useState(Date.now());
  const [preview, setPreview] = useState(null);
  const [sending, setSending] = useState(false);
  const [anonymous, setAnonymous] = useState(false);
  const [messageLength, setMessageLength] = useState(0);
  const dialog = useRef(null);
  const formRef = useRef(null);

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const raw = Object.fromEntries(new FormData(form));
    if (looksLikeSpam(raw, startedAt)) {
      setStatus('Please take a moment to review your tribute, then try again.');
      return;
    }
    const result = validateTribute(raw);
    if (result.error) {
      setStatus(result.error);
      return;
    }
    setPreview(result.value);
    dialog.current?.showModal();
  }

  async function confirm() {
    if (!preview || sending) return;
    if (!supabase) {
      setStatus('The family review form is being connected. Please try again soon.');
      dialog.current?.close();
      return;
    }
    setSending(true);
    try {
      const { error } = await supabase
        .from('tributes')
        .insert({ ...preview, candle_id: lightId, approved: false });
      if (error) throw error;
    } catch {
      setSending(false);
      setStatus('Something went wrong. Please try again.');
      dialog.current?.close();
      return;
    }
    setSending(false);
    formRef.current?.reset();
    setAnonymous(false);
    setMessageLength(0);
    setPreview(null);
    dialog.current?.close();
    setStatus('Thank you. Your words have been sent to the family for review.');
  }
  return (
    <section className="write-section section-wrap" id="tribute-form">
      <div className="form-intro">
        <p className="eyebrow">A light, then a memory</p>
        <h2>Add a tribute, if you wish.</h2>
        <p>
          Lighting a star is enough. If you would also like to leave a few words, the family will
          read them before they appear in the book.
        </p>
      </div>
      <details className="tribute-disclosure" open={Boolean(lightId)}>
        <summary>
          {lightId ? 'Add a tribute (optional)' : 'Light a star above to add a tribute'}
        </summary>
        {lightId ? (
          <form ref={formRef} className="tribute-form" onSubmit={submit}>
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
                maxLength="160"
                disabled={anonymous}
                required={!anonymous}
                placeholder="How should we sign your page?"
              />
            </label>
            <label>
              Your relationship <span>(optional)</span>
              <input
                name="relationship"
                maxLength="160"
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
                maxLength="2400"
                rows="5"
                placeholder="Write a memory, a prayer, or a few words of love…"
                aria-describedby="tribute-character-limit"
                onInput={(event) => setMessageLength(Array.from(event.currentTarget.value).length)}
              />
            </label>
            <p id="tribute-character-limit" className="form-note">
              {messageLength} / 1,200 characters. Your words and chosen name stay private until
              approved.
            </p>
            <label className="honeypot" aria-hidden="true">
              Website
              <input name="website" tabIndex="-1" autoComplete="off" />
            </label>
            <div className="form-footer">
              <span className="form-note">Your tribute will be reviewed before publishing.</span>
              <button className="gold-button" type="submit">
                Review tribute
              </button>
            </div>
            <p className="success-message" role="status">
              {status}
            </p>
          </form>
        ) : (
          <a className="text-button" href="#candle">
            Go to the light
          </a>
        )}
      </details>
      <dialog
        className="tribute-preview"
        ref={dialog}
        onClose={() => setPreview(null)}
        aria-labelledby="preview-title"
      >
        <p className="eyebrow">Before you send</p>
        <h3 id="preview-title">Review your tribute</h3>
        <p className="preview-copy">The family will review this before it appears in the book.</p>
        <blockquote>{preview?.message}</blockquote>
        <p className="preview-signature">
          {preview?.anonymous || !preview?.name
            ? 'Anonymous'
            : `${preview.name}${preview.relationship ? ` · ${preview.relationship}` : ''}`}
        </p>
        <div className="preview-actions">
          <button type="button" className="outline-button" onClick={() => dialog.current?.close()}>
            Edit tribute
          </button>
          <button type="button" className="gold-button" disabled={sending} onClick={confirm}>
            {sending ? 'Sending…' : 'Confirm and send'}
          </button>
        </div>
      </dialog>
    </section>
  );
}
