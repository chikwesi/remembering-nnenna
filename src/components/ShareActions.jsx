import { useState } from 'preact/hooks';

export function ShareActions({ label = 'Share this memorial', url }) {
  const [status, setStatus] = useState('');
  const publicUrl = url || `${location.origin}${location.pathname}#top`;
  const message = `Please visit Nnenna’s memorial, read the tributes, and leave a light or memory: ${publicUrl}`;

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'In loving memory of Nnenna',
          text: message,
          url: publicUrl,
        });
      } catch (error) {
        if (error?.name !== 'AbortError') setStatus('Sharing is unavailable right now.');
      }
      return;
    }
    await copyLink();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setStatus('Memorial link copied.');
    } catch {
      setStatus('Copy is unavailable. You can share the WhatsApp link instead.');
    }
  }

  return (
    <div className="share-actions" aria-label={label}>
      <button className="text-button" type="button" onClick={share}>
        Share
      </button>
      <a
        className="text-button whatsapp-link"
        href={`https://wa.me/?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noreferrer"
      >
        WhatsApp
      </a>
      <button className="text-button" type="button" onClick={copyLink}>
        Copy link
      </button>
      <span className="share-status" role="status">
        {status}
      </span>
    </div>
  );
}
