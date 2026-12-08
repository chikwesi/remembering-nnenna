import { useRef, useState } from 'preact/hooks';
import { supabase } from '../lib/supabase.js';
import { looksLikeSpam, validateTribute } from '../lib/security.js';

export function TributeForm() {
  const [status, setStatus] = useState('');
  const [startedAt] = useState(Date.now());
  const [preview, setPreview] = useState(null);
  const [sending, setSending] = useState(false);
  const dialog = useRef(null);
  const formRef = useRef(null);

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const raw = Object.fromEntries(new FormData(form));
    if (looksLikeSpam(raw, startedAt)) {
      setStatus('Thank you. Your words have been received.');
      form.reset();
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
    const { error } = await supabase.from('tributes').insert({ ...preview, approved: false });
    setSending(false);
    if (error) {
      setStatus('Something went wrong. Please try again.');
      dialog.current?.close();
      return;
    }
    formRef.current?.reset();
    setPreview(null);
    dialog.current?.close();
    setStatus('Thank you. Your words have been sent to the family for review.');
  }
  return (
    <section className="write-section section-wrap" id="tribute-form">
      <div className="form-intro">
        <p className="eyebrow">Leave a page in her book</p>
        <h2>Tell us how you remember her.</h2>
        <p>
          Every tribute is read by the family before it appears here. Thank you for helping us keep
          this a kind, considered space.
        </p>
      </div>
      <form ref={formRef} className="tribute-form" onSubmit={submit}>
        <label>
          Your name
          <input name="name" required maxLength="80" placeholder="How should we sign your page?" />
        </label>
        <label>
          Your relationship
          <input name="relationship" maxLength="80" placeholder="Daughter, friend, neighbour…" />
        </label>
        <label>
          Your memory
          <textarea
            name="message"
            required
            maxLength="1200"
            rows="5"
            placeholder="Write a memory, a prayer, or a few words of love…"
          />
        </label>
        <label className="honeypot" aria-hidden="true">
          Website
          <input name="website" tabIndex="-1" autoComplete="off" />
        </label>
        <div className="form-footer">
          <span className="form-note">Your tribute will be reviewed before publishing.</span>
          <button className="gold-button" type="submit">
            Submit tribute
          </button>
        </div>
        <p className="success-message" role="status">
          {status}
        </p>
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
          Please check your words. The family will read them before they appear in the book.
        </p>
        <blockquote>{preview?.message}</blockquote>
        <p className="preview-signature">
          {preview?.name}
          {preview?.relationship ? ` · ${preview.relationship}` : ''}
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
