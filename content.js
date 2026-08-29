// BrowserMind v0.4 — content script
// Captures readable page content locally and sends lightweight activity heartbeats.

(() => {
  if (!['http:', 'https:'].includes(location.protocol)) return;

  let captureAllowed = false;
  let saved = false;
  let heartbeatTimer = null;

  init();

  async function init() {
    try {
      const result = await chrome.runtime.sendMessage({
        type: 'SHOULD_CAPTURE',
        hostname: location.hostname,
        url: location.href
      });

      captureAllowed = Boolean(result?.allowed);
      if (!captureAllowed) return;

      // Avoid obvious credential-entry pages.
      if (document.querySelector('input[type="password"]')) return;

      setTimeout(capturePage, 1400);

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') startHeartbeat();
        else stopHeartbeat();
      });

      window.addEventListener('pagehide', stopHeartbeat);
    } catch (error) {
      console.debug('BrowserMind init skipped:', error);
    }
  }

  async function capturePage() {
    const text = extractReadableText();
    if (text.length < 220) return;

    const memory = {
      title: document.title || location.hostname,
      url: location.href,
      hostname: location.hostname,
      description: getMetaDescription(),
      headings: extractHeadings(),
      text: text.slice(0, 12000),
      wordCount: countWords(text),
      savedAt: Date.now()
    };

    try {
      const response = await chrome.runtime.sendMessage({
        type: 'SAVE_MEMORY',
        payload: memory
      });
      saved = Boolean(response?.success);
      if (saved && document.visibilityState === 'visible') startHeartbeat();
    } catch (error) {
      console.debug('BrowserMind save skipped:', error);
    }
  }

  function startHeartbeat() {
    if (!captureAllowed || !saved || heartbeatTimer) return;
    heartbeatTimer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      chrome.runtime.sendMessage({
        type: 'ACTIVITY_HEARTBEAT',
        url: location.href,
        seconds: 15
      }).catch(() => {});
    }, 15000);
  }

  function stopHeartbeat() {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  }

  function extractReadableText() {
    const selectors = [
      'article', 'main', '[role="main"]', '.article', '.post', '.content', '.entry-content'
    ];
    let best = '';

    for (const selector of selectors) {
      for (const node of document.querySelectorAll(selector)) {
        const candidate = cleanText(node.innerText || '');
        if (candidate.length > best.length) best = candidate;
      }
    }

    if (best.length < 500) best = cleanText(document.body?.innerText || '');
    return best;
  }

  function getMetaDescription() {
    return cleanText(
      document.querySelector('meta[name="description"]')?.content ||
      document.querySelector('meta[property="og:description"]')?.content || ''
    );
  }

  function extractHeadings() {
    return Array.from(document.querySelectorAll('h1, h2, h3'))
      .map(el => cleanText(el.innerText || ''))
      .filter(text => text.length > 2)
      .slice(0, 24);
  }

  function countWords(text) {
    return (text.match(/[A-Za-z0-9\u0980-\u09FF]+/g) || []).length;
  }

  function cleanText(value) {
    return String(value || '')
      .replace(/\u00A0/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
})();
