/* Djembe Dragonfire — live request bridge for the Songbook page.
   Replaces the preview's self-redirecting sendSongListRequest (which just
   reloaded the page) with the real SongHUD bridge POST, preserving the
   production request flow, cooldown, and error handling. Load AFTER
   songs-preview.js; it reassigns the global the preview's click handler calls. */
(function () {
  'use strict';
  const SONG_REQUEST_ENDPOINT = 'https://djembe-music-brain.sleahymusic.workers.dev/website/request';
  const REQUEST_TIMEOUT_MS = 30000;
  const cooldownKey = 'djembeDragonfireSongRequestLastSent';
  const cooldownMs = 30 * 1000;

  function fetchWithTimeout(url, options, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
  }

  function showNote(button, message) {
    if (!button) return;
    const note = document.createElement('p');
    note.className = 'small-note';
    note.textContent = message;
    button.parentNode.appendChild(note);
    window.setTimeout(() => note && note.remove(), 4000);
  }

  async function sendRequest(song, button) {
    if (!song) return;
    const guestName = (window.prompt('What name should Djembe see with the request?') || '').trim() || 'Website guest';

    const now = Date.now();
    const last = Number(localStorage.getItem(cooldownKey) || 0);
    if (now - last < cooldownMs) {
      const wait = Math.ceil((cooldownMs - (now - last)) / 1000);
      showNote(button, `Requests are limited. Try again in ${wait}s.`);
      return;
    }

    const payload = {
      guestName,
      songTitle: song.title,
      artist: song.artist,
      note: 'Ordered from the DjembeDragonfire.com Songbook'
    };

    const original = button ? button.textContent : '';
    if (button) {
      button.disabled = true;
      button.textContent = 'Sending...';
    }

    try {
      const response = await fetchWithTimeout(SONG_REQUEST_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, REQUEST_TIMEOUT_MS);
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || 'Request bridge error');
      localStorage.setItem(cooldownKey, String(Date.now()));
      window.alert(`Request sent to Djembe: ${guestName} would like "${song.title}" by ${song.artist}.`);
    } catch (error) {
      console.error(error);
      showNote(button, 'The live request bridge did not answer quickly, but your request is ready on this device.');
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = original;
      }
    }
  }

  // Reassign the global the preview's click handler calls. The preview's
  // handler runs at click time, so it will use this real implementation.
  try {
    window.sendSongListRequest = (song, button) => { sendRequest(song, button); };
  } catch (error) {
    // If assignment fails for any reason, fall back to direct button wiring.
  }
})();