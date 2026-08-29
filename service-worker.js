// BrowserMind v0.4 — service worker
// Local-only memory processing: summary, tags, topic, privacy, retention and activity time.

const MAX_PAGE_MEMORIES = 1200;

const DEFAULT_SETTINGS = {
  trackingEnabled: true,
  excludedDomains: [
    'accounts.google.com',
    'myaccount.google.com'
  ],
  retentionDays: 0,
  weeklyGoal: 30,
  sessionGapMinutes: 35
};

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch(console.error);

chrome.runtime.onInstalled.addListener(async () => {
  const data = await chrome.storage.local.get({
    memories: [],
    collections: [],
    settings: DEFAULT_SETTINGS
  });

  const memories = Array.isArray(data.memories)
    ? data.memories.map(upgradeMemory)
    : [];
  const collections = Array.isArray(data.collections) ? data.collections : [];
  const settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };

  await chrome.storage.local.set({ memories, collections, settings });
  await applyRetention(settings.retentionDays);
  console.log('BrowserMind v0.4 ready.');
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SHOULD_CAPTURE') {
    shouldCapture(message.hostname, message.url)
      .then(allowed => sendResponse({ allowed }))
      .catch(() => sendResponse({ allowed: false }));
    return true;
  }

  if (message.type === 'SAVE_MEMORY') {
    saveMemory(message.payload)
      .then(memory => sendResponse({ success: Boolean(memory), memory }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (message.type === 'ACTIVITY_HEARTBEAT') {
    addActivity(message.url, Number(message.seconds) || 15)
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
});

async function shouldCapture(hostname, url) {
  const { settings } = await chrome.storage.local.get({ settings: DEFAULT_SETTINGS });
  const finalSettings = { ...DEFAULT_SETTINGS, ...(settings || {}) };
  if (!finalSettings.trackingEnabled) return false;
  if (!hostname) return false;

  const lowerHost = hostname.toLowerCase();
  const lowerUrl = String(url || '').toLowerCase();

  // Common sensitive / authentication paths are skipped by default.
  const sensitivePathHints = [
    '/login', '/signin', '/sign-in', '/password', '/checkout', '/payment',
    '/banking', '/wallet', '/auth/', '/oauth/'
  ];
  if (sensitivePathHints.some(item => lowerUrl.includes(item))) return false;

  return !finalSettings.excludedDomains.some(pattern => domainMatches(lowerHost, pattern));
}

async function saveMemory(rawMemory) {
  if (!rawMemory?.url || !rawMemory?.hostname) return null;
  if (!(await shouldCapture(rawMemory.hostname, rawMemory.url))) return null;

  const data = await chrome.storage.local.get({
    memories: [],
    settings: DEFAULT_SETTINGS
  });
  let memories = Array.isArray(data.memories) ? data.memories : [];
  const settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };

  const old = memories.find(memory => memory.url === rawMemory.url);
  const processed = {
    ...rawMemory,
    id: old?.id || makeId('mem'),
    kind: 'page',
    summary: createSummary(rawMemory),
    autoTags: createAutoTags(rawMemory),
    topic: classifyTopic(rawMemory),
    favorite: Boolean(old?.favorite),
    pinned: Boolean(old?.pinned),
    note: old?.note || '',
    tags: Array.isArray(old?.tags) ? old.tags : [],
    collectionIds: Array.isArray(old?.collectionIds) ? old.collectionIds : [],
    activeSeconds: Number(old?.activeSeconds) || 0,
    visitCount: (Number(old?.visitCount) || 0) + 1,
    firstVisited: Number(old?.firstVisited) || Number(rawMemory.savedAt) || Date.now(),
    savedAt: Number(rawMemory.savedAt) || Date.now(),
    lastVisited: Number(rawMemory.savedAt) || Date.now()
  };

  memories = memories.filter(memory => memory.url !== processed.url);
  memories.unshift(processed);

  // Unlimited storage permission is requested, but a practical cap keeps UI fast.
  if (memories.length > MAX_PAGE_MEMORIES) memories = memories.slice(0, MAX_PAGE_MEMORIES);

  await chrome.storage.local.set({ memories });
  await applyRetention(settings.retentionDays);
  return processed;
}

async function addActivity(url, seconds) {
  if (!url || seconds <= 0) return;
  let hostname = '';
  try { hostname = new URL(url).hostname; } catch { return; }
  if (!(await shouldCapture(hostname, url))) return;
  const { memories = [] } = await chrome.storage.local.get({ memories: [] });
  const updated = memories.map(memory => {
    if (memory.url !== url) return memory;
    return {
      ...memory,
      activeSeconds: Math.min((Number(memory.activeSeconds) || 0) + seconds, 12 * 60 * 60)
    };
  });
  await chrome.storage.local.set({ memories: updated });
}

async function applyRetention(days) {
  const retentionDays = Number(days) || 0;
  if (retentionDays <= 0) return;
  const cutoff = Date.now() - retentionDays * 86400000;
  const { memories = [] } = await chrome.storage.local.get({ memories: [] });
  const kept = memories.filter(memory => memory.favorite || memory.pinned || memory.savedAt >= cutoff);
  if (kept.length !== memories.length) {
    await chrome.storage.local.set({ memories: kept });
  }
}

function upgradeMemory(memory) {
  const base = {
    ...memory,
    id: memory.id || makeId('mem'),
    kind: memory.kind || 'page',
    favorite: Boolean(memory.favorite),
    pinned: Boolean(memory.pinned),
    note: memory.note || '',
    tags: Array.isArray(memory.tags) ? memory.tags : [],
    autoTags: Array.isArray(memory.autoTags) ? memory.autoTags : createAutoTags(memory),
    topic: memory.topic || classifyTopic(memory),
    collectionIds: Array.isArray(memory.collectionIds) ? memory.collectionIds : [],
    activeSeconds: Number(memory.activeSeconds) || 0,
    visitCount: Number(memory.visitCount) || 1,
    firstVisited: Number(memory.firstVisited) || Number(memory.savedAt) || Date.now(),
    lastVisited: Number(memory.lastVisited) || Number(memory.savedAt) || Date.now(),
    summary: memory.summary || createSummary(memory)
  };
  return base;
}

function createSummary(memory) {
  const description = cleanText(memory.description || '');
  if (description.length >= 70 && description.length <= 420) return description;

  const text = cleanText(memory.text || '');
  if (text.length <= 420) return text;

  const sentences = (text.match(/[^.!?।]+[.!?।]+|[^.!?।]+$/g) || [])
    .map(cleanText)
    .filter(sentence => sentence.length >= 45 && sentence.length <= 360)
    .slice(0, 140);

  if (sentences.length < 2) return `${text.slice(0, 400)}${text.length > 400 ? '…' : ''}`;

  const stop = getStopWords();
  const allWords = tokenize(text);
  const freq = {};
  allWords.forEach(word => {
    if (!stop.has(word)) freq[word] = (freq[word] || 0) + 1;
  });

  const titleWords = new Set(tokenize(memory.title || '').filter(word => !stop.has(word)));
  const headingWords = new Set(tokenize((memory.headings || []).join(' ')).filter(word => !stop.has(word)));

  const scored = sentences.map((sentence, index) => {
    const words = tokenize(sentence).filter(word => !stop.has(word));
    let score = 0;
    words.forEach(word => {
      score += Math.min(freq[word] || 0, 8);
      if (titleWords.has(word)) score += 4;
      if (headingWords.has(word)) score += 2;
    });
    if (words.length) score /= Math.sqrt(words.length);
    if (index < 4) score += 4;
    else if (index < 12) score += 1.5;
    return { sentence, index, score };
  });

  const selected = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .sort((a, b) => a.index - b.index)
    .map(item => item.sentence)
    .join(' ');

  return selected.length > 720 ? `${selected.slice(0, 720)}…` : selected;
}

function createAutoTags(memory) {
  const source = [
    memory.title || '',
    ...(memory.headings || []),
    memory.description || '',
    String(memory.text || '').slice(0, 5000)
  ].join(' ');
  const stop = getStopWords();
  const titleWords = new Set(tokenize(memory.title || ''));
  const freq = {};

  tokenize(source).forEach(word => {
    if (stop.has(word) || word.length < 3 || /^\d+$/.test(word)) return;
    freq[word] = (freq[word] || 0) + 1 + (titleWords.has(word) ? 3 : 0);
  });

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)
    .map(([word]) => word);
}

function classifyTopic(memory) {
  const source = normalize([
    memory.title || '',
    memory.description || '',
    ...(memory.headings || []),
    String(memory.text || '').slice(0, 5000)
  ].join(' '));

  const groups = {
    'Programming': ['javascript', 'python', 'java', 'c++', 'programming', 'code', 'algorithm', 'github', 'developer', 'react', 'node'],
    'Networking': ['tcp', 'udp', 'network', 'routing', 'router', 'congestion', 'protocol', 'dns', 'http', 'ip address', 'subnet'],
    'Cybersecurity': ['security', 'cyber', 'vulnerability', 'malware', 'phishing', 'exploit', 'encryption', 'pentest', 'firewall', 'authentication'],
    'AI & ML': ['machine learning', 'artificial intelligence', 'neural', 'transformer', 'llm', 'model', 'deep learning', 'classification'],
    'Database': ['database', 'sql', 'mysql', 'postgres', 'mongodb', 'query', 'schema', 'normalization'],
    'Research': ['research', 'paper', 'journal', 'study', 'methodology', 'citation', 'dataset', 'experiment'],
    'Education': ['tutorial', 'course', 'lecture', 'exam', 'lesson', 'learning', 'university', 'student'],
    'News': ['news', 'breaking', 'report', 'politics', 'world', 'latest'],
    'Productivity': ['productivity', 'task', 'calendar', 'workflow', 'note', 'project management'],
    'Health': ['health', 'medical', 'medicine', 'disease', 'treatment', 'clinical']
  };

  let bestTopic = 'General';
  let bestScore = 0;
  for (const [topic, keywords] of Object.entries(groups)) {
    let score = 0;
    keywords.forEach(keyword => {
      if (source.includes(keyword)) score += keyword.includes(' ') ? 3 : 1;
    });
    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }
  return bestTopic;
}

function domainMatches(host, pattern) {
  const cleaned = String(pattern || '')
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .trim();
  if (!cleaned) return false;
  const normalizedHost = host.replace(/^www\./, '');
  return normalizedHost === cleaned || normalizedHost.endsWith(`.${cleaned}`);
}

function tokenize(value) {
  return (normalize(value).match(/[a-z0-9+#._-]{3,}|[\u0980-\u09FF]{2,}/g) || []);
}

function normalize(value) {
  return String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function cleanText(value) {
  return String(value || '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function getStopWords() {
  return new Set([
    'the','and','for','that','this','with','from','have','has','was','were','are','you','your','but','not','can','will','more','into','about','when','where','what','which','their','they','them','than','then','also','been','being','would','could','should','there','here','some','such','only','other','these','those','using','used','use','page','home','menu','login','sign','click','read','article','website','www','https','http','com','org','net','get','new','one','two','how','why','who','all','may','our','out','any','each','over','under','most','many','much','very',
    'একটি','এই','এবং','করে','করা','হয়','হয়','থেকে','জন্য','সাথে','কিন্তু','যে','কি','কী','তার','তাদের','আমি','আমার','তুমি','আপনি','নিয়ে','নিয়ে','আরও','এটা','ওই','এখানে'
  ]);
}
