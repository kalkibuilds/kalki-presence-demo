'use strict';
(function () {
  const byId = id => document.getElementById(id);
  const enable = byId('avatar-captions-enable');
  const clear = byId('avatar-caption-clear');
  const panel = byId('avatar-caption');
  const source = byId('avatar-caption-source');
  const speech = byId('avatar-caption-speech');
  const text = byId('avatar-caption-text');
  if (![enable, clear, panel, source, speech, text].every(Boolean)) return;

  // One caption only. No history, storage, speech synthesis, or network I/O.
  let current = null;
  function reset() {
    current = null;
    source.textContent = '';
    speech.textContent = '';
    text.textContent = '';
    panel.hidden = true;
    clear.disabled = true;
  }

  // If a browser restores form state, still require consent for this page load.
  enable.checked = false;
  reset();
  clear.addEventListener('click', () => { reset(); enable.focus(); });
  enable.addEventListener('change', reset);
  document.addEventListener('kalki:reply', event => {
    if (!enable.checked) return;
    const reply = event.detail;
    if (!reply || typeof reply.id !== 'string' || !/^[a-zA-Z0-9-]{1,72}$/.test(reply.id) ||
        typeof reply.text !== 'string' || !reply.text.trim() ||
        reply.source !== 'demo') return;
    current = reply.id;
    source.textContent = 'Demo reply';
    text.textContent = reply.text.slice(0, 4000);
    speech.textContent = '';
    panel.hidden = false;
    clear.disabled = false;
  });
  document.addEventListener('kalki:reply-speech', event => {
    if (!enable.checked || current === null || event.detail?.id !== current) return;
    if (event.detail.phase === 'start') speech.textContent = 'Speaking';
    if (event.detail.phase === 'end') speech.textContent = '';
  });
  window.addEventListener('pagehide', () => {enable.checked = false; reset()});
})();
