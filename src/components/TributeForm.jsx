import { useState } from 'preact/hooks';
import { supabase } from '../lib/supabase.js';
import { looksLikeSpam, validateTribute } from '../lib/security.js';

export function TributeForm() {
  const [status, setStatus] = useState('');
  const [startedAt] = useState(Date.now());
  async function submit(event) {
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
    if (!supabase) {
      setStatus('The family review form is being connected. Please try again soon.');
      return;
    }
    const { error } = await supabase.from('tributes').insert({ ...result.value, approved: false });
    if (error) {
      setStatus('Something went wrong. Please try again.');
      return;
    }
    form.reset();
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
      <form className="tribute-form" onSubmit={submit}>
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
    </section>
  );
}
