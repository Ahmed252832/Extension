// BrowserMind v0.4 — complete local-first side panel

const DEFAULT_SETTINGS = {
  trackingEnabled: true,
  excludedDomains: ['accounts.google.com', 'myaccount.google.com'],
  retentionDays: 0,
  weeklyGoal: 30,
  sessionGapMinutes: 35
};

const state = {
  memories: [],
  collections: [],
  settings: { ...DEFAULT_SETTINGS },
  currentView: 'dashboard',
  editingMemoryId: null,
  favoriteOnly: false,
  pinnedOnly: false,
  timelineRange: 'week'
};

const $ = id => document.getElementById(id);
const els = {
  viewNav: $('viewNav'),
  trackingToggle: $('trackingToggle'),
  settingsTrackingToggle: $('settingsTrackingToggle'),
  dashboardGreeting: $('dashboardGreeting'),
  dashboardStats: $('dashboardStats'),
  weeklyActivityLabel: $('weeklyActivityLabel'),
  weeklyBars: $('weeklyBars'),
  resumeSession: $('resumeSession'),
  resumePanel: $('resumePanel'),
  onThisDay: $('onThisDay'),
  dashboardTopics: $('dashboardTopics'),
  dashboardDomains: $('dashboardDomains'),
  goalLabel: $('goalLabel'),
  goalProgress: $('goalProgress'),
  goalText: $('goalText'),
  quickNoteBtn: $('quickNoteBtn'),
  memoryQuickNoteBtn: $('memoryQuickNoteBtn'),
  memorySearch: $('memorySearch'),
  dateFilter: $('dateFilter'),
  domainFilter: $('domainFilter'),
  favoriteFilter: $('favoriteFilter'),
  pinnedFilter: $('pinnedFilter'),
  searchBtn: $('searchBtn'),
  resetSearchBtn: $('resetSearchBtn'),
  memoryResultTitle: $('memoryResultTitle'),
  memoryResultCount: $('memoryResultCount'),
  memoryList: $('memoryList'),
  timelineRange: $('timelineRange'),
  timelineList: $('timelineList'),
  topicCards: $('topicCards'),
  topicGraph: $('topicGraph'),
  topicDetailPanel: $('topicDetailPanel'),
  topicDetailTitle: $('topicDetailTitle'),
  topicDetailList: $('topicDetailList'),
  closeTopicDetail: $('closeTopicDetail'),
  sessionList: $('sessionList'),
  newCollectionBtn: $('newCollectionBtn'),
  collectionList: $('collectionList'),
  collectionDetailPanel: $('collectionDetailPanel'),
  collectionDetailTitle: $('collectionDetailTitle'),
  collectionDetailList: $('collectionDetailList'),
  closeCollectionDetail: $('closeCollectionDetail'),
  insightStats: $('insightStats'),
  heatmap: $('heatmap'),
  weeklyReportRange: $('weeklyReportRange'),
  weeklyReport: $('weeklyReport'),
  activityPatterns: $('activityPatterns'),
  weeklyGoalInput: $('weeklyGoalInput'),
  sessionGapInput: $('sessionGapInput'),
  retentionSelect: $('retentionSelect'),
  excludedDomainsInput: $('excludedDomainsInput'),
  savePrivacyBtn: $('savePrivacyBtn'),
  exportBtn: $('exportBtn'),
  importBtn: $('importBtn'),
  importFile: $('importFile'),
  cleanDuplicatesBtn: $('cleanDuplicatesBtn'),
  deleteTodayBtn: $('deleteTodayBtn'),
  deleteWeekBtn: $('deleteWeekBtn'),
  deleteAllBtn: $('deleteAllBtn'),
  memoryModal: $('memoryModal'),
  memoryModalTitle: $('memoryModalTitle'),
  memoryNoteInput: $('memoryNoteInput'),
  memoryTagsInput: $('memoryTagsInput'),
  memoryCollectionChecks: $('memoryCollectionChecks'),
  saveMemoryEditBtn: $('saveMemoryEditBtn'),
  collectionModal: $('collectionModal'),
  collectionNameInput: $('collectionNameInput'),
  collectionDescriptionInput: $('collectionDescriptionInput'),
  createCollectionBtn: $('createCollectionBtn'),
  quickNoteModal: $('quickNoteModal'),
  quickNoteTitle: $('quickNoteTitle'),
  quickNoteText: $('quickNoteText'),
  quickNoteTags: $('quickNoteTags'),
  saveQuickNoteBtn: $('saveQuickNoteBtn'),
  relatedModal: $('relatedModal'),
  relatedModalTitle: $('relatedModalTitle'),
  relatedList: $('relatedList'),
  toast: $('toast')
};

init();

async function init() {
  bindEvents();
  await refreshData();
  renderSettings();
  renderDashboard();
}

function bindEvents() {
  els.viewNav.addEventListener('click', async event => {
    const button = event.target.closest('button[data-view]');
    if (!button) return;
    await switchView(button.dataset.view);
  });

  els.trackingToggle.addEventListener('click', toggleTracking);
  els.settingsTrackingToggle.addEventListener('click', toggleTracking);
  els.quickNoteBtn.addEventListener('click', openQuickNote);
  els.memoryQuickNoteBtn.addEventListener('click', openQuickNote);

  els.searchBtn.addEventListener('click', renderMemorySearch);
  els.memorySearch.addEventListener('keydown', event => {
    if (event.key === 'Enter') renderMemorySearch();
  });
  els.dateFilter.addEventListener('change', renderMemorySearch);
  els.domainFilter.addEventListener('change', renderMemorySearch);
  els.favoriteFilter.addEventListener('click', () => {
    state.favoriteOnly = !state.favoriteOnly;
    els.favoriteFilter.classList.toggle('active', state.favoriteOnly);
    renderMemorySearch();
  });
  els.pinnedFilter.addEventListener('click', () => {
    state.pinnedOnly = !state.pinnedOnly;
    els.pinnedFilter.classList.toggle('active', state.pinnedOnly);
    renderMemorySearch();
  });
  els.resetSearchBtn.addEventListener('click', resetSearch);

  els.timelineRange.addEventListener('click', event => {
    const button = event.target.closest('button[data-range]');
    if (!button) return;
    state.timelineRange = button.dataset.range;
    [...els.timelineRange.querySelectorAll('button')].forEach(btn => btn.classList.toggle('active', btn === button));
    renderTimeline();
  });

  els.closeTopicDetail.addEventListener('click', () => els.topicDetailPanel.classList.add('hidden'));
  els.closeCollectionDetail.addEventListener('click', () => els.collectionDetailPanel.classList.add('hidden'));

  els.newCollectionBtn.addEventListener('click', () => openModal('collectionModal'));
  els.createCollectionBtn.addEventListener('click', createCollection);
  els.saveMemoryEditBtn.addEventListener('click', saveMemoryEdit);
  els.saveQuickNoteBtn.addEventListener('click', saveQuickNote);

  els.savePrivacyBtn.addEventListener('click', savePrivacySettings);
  els.exportBtn.addEventListener('click', exportBackup);
  els.importBtn.addEventListener('click', () => els.importFile.click());
  els.importFile.addEventListener('change', importBackup);
  els.cleanDuplicatesBtn.addEventListener('click', cleanDuplicates);
  els.deleteTodayBtn.addEventListener('click', () => deleteRange('today'));
  els.deleteWeekBtn.addEventListener('click', () => deleteRange('week'));
  els.deleteAllBtn.addEventListener('click', deleteEverything);

  document.addEventListener('click', event => {
    const closeTarget = event.target.closest('[data-close-modal]');
    if (closeTarget) closeModal(closeTarget.dataset.closeModal);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      ['memoryModal','collectionModal','quickNoteModal','relatedModal'].forEach(closeModal);
    }
  });
}

async function refreshData() {
  const data = await chrome.storage.local.get({
    memories: [], collections: [], settings: DEFAULT_SETTINGS
  });
  state.memories = Array.isArray(data.memories) ? data.memories : [];
  state.collections = Array.isArray(data.collections) ? data.collections : [];
  state.settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
  ensureMemorySchema();
  renderTrackingButtons();
}

function ensureMemorySchema() {
  state.memories = state.memories.map(memory => ({
    favorite: false, pinned: false, tags: [], autoTags: [], collectionIds: [],
    activeSeconds: 0, visitCount: 1, topic: 'General', kind: 'page',
    ...memory
  }));
}

async function persistMemories() {
  await chrome.storage.local.set({ memories: state.memories });
}

async function persistCollections() {
  await chrome.storage.local.set({ collections: state.collections });
}

async function persistSettings() {
  await chrome.storage.local.set({ settings: state.settings });
}

async function switchView(view) {
  state.currentView = view;
  await refreshData();
  document.querySelectorAll('.view').forEach(section => section.classList.toggle('active', section.id === `view-${view}`));
  els.viewNav.querySelectorAll('button[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === view));

  if (view === 'dashboard') renderDashboard();
  if (view === 'memories') { populateDomainFilter(); renderMemorySearch(); }
  if (view === 'timeline') renderTimeline();
  if (view === 'topics') renderTopics();
  if (view === 'sessions') renderSessions();
  if (view === 'collections') renderCollections();
  if (view === 'insights') renderInsights();
  if (view === 'settings') renderSettings();
}

// ---------------- Dashboard ----------------
function renderDashboard() {
  const memories = sortedMemories();
  const today = filterByRange(memories, 'today');
  const week = filterByRange(memories, 'week');
  const activeSeconds = sum(memories, m => Number(m.activeSeconds) || 0);
  const uniqueDomains = new Set(memories.filter(m => m.hostname).map(m => m.hostname)).size;
  els.dashboardGreeting.textContent = today.length ? `You remembered ${today.length} page${today.length === 1 ? '' : 's'} today` : 'Your web memory is ready';

  els.dashboardStats.innerHTML = '';
  [
    ['Memories', memories.length, 'all saved'],
    ['Today', today.length, 'new memories'],
    ['This week', week.length, 'pages & notes'],
    ['Reading time', formatDuration(activeSeconds), `${uniqueDomains} websites`]
  ].forEach(([label, value, sub]) => els.dashboardStats.appendChild(statCard(label, value, sub)));

  renderWeeklyBars();
  renderDashboardTopLists();
  renderOnThisDay();
  renderResumeSession();
  renderGoal();
}

function renderWeeklyBars() {
  const days = lastNDays(7);
  const counts = days.map(day => state.memories.filter(m => sameDay(new Date(m.savedAt), day)).length);
  const max = Math.max(1, ...counts);
  els.weeklyBars.innerHTML = '';
  days.forEach((day, index) => {
    const item = document.createElement('div'); item.className = 'bar-item';
    const count = document.createElement('b'); count.textContent = counts[index];
    const fill = document.createElement('div'); fill.className = 'bar-fill'; fill.style.height = `${Math.max(3, (counts[index] / max) * 88)}px`;
    const label = document.createElement('span'); label.textContent = day.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2);
    item.append(count, fill, label); els.weeklyBars.appendChild(item);
  });
  els.weeklyActivityLabel.textContent = `${sum(counts, value => value)} memories`;
}

function renderDashboardTopLists() {
  const week = filterByRange(state.memories, 'week');
  const topicCounts = countBy(week, m => m.topic || 'General');
  const domainCounts = countBy(week.filter(m => m.hostname), m => cleanDomain(m.hostname));
  renderMiniList(els.dashboardTopics, topEntries(topicCounts, 5), 'memory');
  renderMiniList(els.dashboardDomains, topEntries(domainCounts, 5), 'visit');
}

function renderMiniList(container, entries, unit) {
  container.innerHTML = '';
  const wrapper = document.createElement('div'); wrapper.className = 'mini-list';
  if (!entries.length) { wrapper.append(emptyInline('Not enough activity yet.')); container.appendChild(wrapper); return; }
  entries.forEach(([name, value]) => {
    const row = document.createElement('div'); row.className = 'mini-row';
    const n = document.createElement('span'); n.className = 'name'; n.textContent = name;
    const v = document.createElement('span'); v.className = 'value'; v.textContent = `${value} ${unit}${value === 1 ? '' : 's'}`;
    row.append(n, v); wrapper.appendChild(row);
  });
  container.appendChild(wrapper);
}

function renderOnThisDay() {
  const now = new Date();
  const echoes = state.memories
    .filter(m => !sameDay(new Date(m.savedAt), now))
    .map(m => ({ memory: m, daysAgo: Math.round((startOfDay(now) - startOfDay(new Date(m.savedAt))) / 86400000) }))
    .filter(x => [7, 14, 30, 90, 180, 365, 730].includes(x.daysAgo))
    .sort((a, b) => a.daysAgo - b.daysAgo)
    .slice(0, 4);
  els.onThisDay.innerHTML = '';
  if (!echoes.length) { els.onThisDay.appendChild(emptyInline('No memory echoes yet. Keep browsing and this gets better over time.')); return; }
  const wrap = document.createElement('div'); wrap.className = 'mini-list';
  echoes.forEach(({ memory, daysAgo }) => {
    const row = document.createElement('div'); row.className = 'mini-row';
    const left = document.createElement('span'); left.className = 'name'; left.textContent = memory.title || 'Untitled';
    const right = document.createElement('span'); right.className = 'value'; right.textContent = `${daysAgo} days ago`;
    row.append(left, right); wrap.appendChild(row);
  });
  els.onThisDay.appendChild(wrap);
}

function renderResumeSession() {
  const sessions = buildSessions();
  els.resumeSession.innerHTML = '';
  if (!sessions.length) { els.resumePanel.classList.add('hidden'); return; }
  els.resumePanel.classList.remove('hidden');

  // Show several recent sessions so the user can choose exactly which one to resume.
  sessions.slice(0, 6).forEach(session => {
    const card = document.createElement('div'); card.className = 'session-card';
    const top = document.createElement('div'); top.className = 'session-top';
    const title = document.createElement('strong'); title.textContent = session.topic || 'Research session';
    const when = document.createElement('span');
    when.textContent = `${friendlyDate(new Date(session.start))} • ${formatSessionTime(session.start, session.end)}`;
    top.append(title, when);

    const meta = document.createElement('div'); meta.className = 'session-meta';
    [
      `${session.memories.length} pages`, formatDuration(session.activeSeconds), `${session.domains.size} sites`
    ].forEach(text => meta.appendChild(chip(text)));

    const pages = document.createElement('div'); pages.className = 'session-pages';
    session.memories.slice(-3).reverse().forEach(memory => {
      const p = document.createElement('button');
      p.className = 'session-page session-page-button';
      p.textContent = `• ${memory.title}`;
      p.title = 'Open only this page';
      p.addEventListener('click', () => chrome.tabs.create({ url: memory.url }));
      pages.appendChild(p);
    });

    const actions = document.createElement('div'); actions.className = 'session-actions';
    const resume = button('▶ Resume this session');
    resume.addEventListener('click', () => resumeResearchSession(session));
    const view = button('View all sessions');
    view.addEventListener('click', () => { switchView('sessions'); });
    actions.append(resume, view);
    card.append(top, meta, pages, actions);
    els.resumeSession.appendChild(card);
  });
}

function renderGoal() {
  const goal = Math.max(1, Number(state.settings.weeklyGoal) || 30);
  const count = filterByRange(state.memories, 'week').length;
  const percent = Math.min(100, Math.round((count / goal) * 100));
  els.goalLabel.textContent = `${count} / ${goal}`;
  els.goalProgress.style.width = `${percent}%`;
  els.goalText.textContent = count >= goal ? `Goal reached — ${count - goal} memories beyond your target.` : `${goal - count} useful memories to reach this week's goal.`;
}

// ---------------- Memory Library ----------------
function populateDomainFilter() {
  const current = els.domainFilter.value;
  const domains = [...new Set(state.memories.map(m => m.hostname).filter(Boolean).map(cleanDomain))].sort();
  els.domainFilter.innerHTML = '<option value="all">All websites</option>';
  domains.forEach(domain => {
    const option = document.createElement('option'); option.value = domain; option.textContent = domain; els.domainFilter.appendChild(option);
  });
  if (domains.includes(current)) els.domainFilter.value = current;
}

function renderMemorySearch() {
  const query = els.memorySearch.value.trim();
  const inferredRange = parseTimeWindow(query);
  const selectedRange = els.dateFilter.value !== 'all' ? els.dateFilter.value : inferredRange;
  const terms = extractSearchTerms(query);
  let results = state.memories.filter(m => selectedRange === 'all' ? true : isInRange(m.savedAt, selectedRange));

  if (els.domainFilter.value !== 'all') results = results.filter(m => cleanDomain(m.hostname) === els.domainFilter.value);
  if (state.favoriteOnly) results = results.filter(m => m.favorite);
  if (state.pinnedOnly) results = results.filter(m => m.pinned);

  if (terms.length) results = rankMemories(results, terms);
  else results = results.map(m => ({ ...m, matchPercent: null })).sort(memorySort);

  els.memoryResultTitle.textContent = terms.length || query ? 'Matching memories' : 'Recent memories';
  els.memoryResultCount.textContent = results.length;
  renderMemoryCards(els.memoryList, results, { limit: 120 });
}

function resetSearch() {
  els.memorySearch.value = '';
  els.dateFilter.value = 'all'; els.domainFilter.value = 'all';
  state.favoriteOnly = false; state.pinnedOnly = false;
  els.favoriteFilter.classList.remove('active'); els.pinnedFilter.classList.remove('active');
  renderMemorySearch();
}

function rankMemories(memories, terms) {
  return memories.map(memory => {
    let score = 0; let matched = 0;
    const areas = {
      title: normalize(memory.title),
      summary: normalize(memory.summary),
      text: normalize(memory.text),
      note: normalize(memory.note),
      topic: normalize(memory.topic),
      domain: normalize(memory.hostname),
      tags: normalize([...(memory.tags || []), ...(memory.autoTags || [])].join(' '))
    };
    terms.forEach(term => {
      let found = false;
      if (areas.title.includes(term)) { score += 14; found = true; }
      if (areas.topic.includes(term)) { score += 12; found = true; }
      if (areas.tags.includes(term)) { score += 10; found = true; }
      if (areas.note.includes(term)) { score += 9; found = true; }
      if (areas.summary.includes(term)) { score += 7; found = true; }
      if (areas.domain.includes(term)) { score += 5; found = true; }
      if (areas.text.includes(term)) { score += 2; found = true; }
      if (found) matched++;
    });
    const coverage = terms.length ? matched / terms.length : 0;
    const matchPercent = Math.min(99, Math.round(coverage * 75 + Math.min(24, score)));
    return { ...memory, _score: score, matchPercent };
  }).filter(m => m._score > 0).sort((a, b) => b._score - a._score || memorySort(a, b));
}

// ---------------- Cards & related ----------------
function renderMemoryCards(container, memories, options = {}) {
  container.innerHTML = '';
  const shown = memories.slice(0, options.limit || memories.length);
  if (!shown.length) { container.appendChild(emptyBlock('No matching memories found.')); return; }
  shown.forEach(memory => container.appendChild(createMemoryCard(memory, options)));
}

function createMemoryCard(memory, options = {}) {
  const card = document.createElement('article'); card.className = `memory-card${memory.pinned ? ' pinned' : ''}`;
  const top = document.createElement('div'); top.className = 'memory-top';
  const info = document.createElement('div'); info.className = 'memory-info';

  if (memory.kind === 'note') {
    const noteIcon = document.createElement('div'); noteIcon.className = 'brain-logo'; noteIcon.style.width = '29px'; noteIcon.style.height = '29px'; noteIcon.style.fontSize = '15px'; noteIcon.textContent = '📝'; info.appendChild(noteIcon);
  } else {
    const img = document.createElement('img'); img.className = 'favicon'; img.alt = ''; img.src = faviconURL(memory.url); img.addEventListener('error', () => img.remove()); info.appendChild(img);
  }

  const titleWrap = document.createElement('div'); titleWrap.style.minWidth = '0';
  const title = document.createElement('div'); title.className = 'memory-title'; title.textContent = memory.title || 'Untitled';
  const domain = document.createElement('div'); domain.className = 'memory-domain'; domain.textContent = memory.kind === 'note' ? 'BrowserMind note' : cleanDomain(memory.hostname || getHostname(memory.url));
  titleWrap.append(title, domain); info.appendChild(titleWrap);

  const tools = document.createElement('div'); tools.className = 'memory-tools';
  const pin = iconButton(memory.pinned ? '📌' : '⌖', 'Pin memory', memory.pinned); pin.addEventListener('click', () => toggleMemoryField(memory.id, 'pinned'));
  const fav = iconButton(memory.favorite ? '★' : '☆', 'Favorite', memory.favorite); fav.addEventListener('click', () => toggleMemoryField(memory.id, 'favorite'));
  tools.append(pin, fav); top.append(info, tools); card.appendChild(top);

  const meta = document.createElement('div'); meta.className = 'memory-meta';
  meta.append(chip(formatRelative(memory.savedAt)), chip(memory.topic || 'General'));
  if (Number(memory.activeSeconds) > 0) meta.append(chip(formatDuration(memory.activeSeconds)));
  if (Number(memory.visitCount) > 1) meta.append(chip(`${memory.visitCount} visits`));
  if (typeof memory.matchPercent === 'number') { const match = chip(`${memory.matchPercent}% match`); match.classList.add('match-chip'); meta.append(match); }
  card.appendChild(meta);

  const summaryBox = document.createElement('div'); summaryBox.className = 'summary-box';
  const label = document.createElement('div'); label.className = 'summary-label'; label.textContent = memory.kind === 'note' ? 'QUICK NOTE' : 'LOCAL SUMMARY';
  const summary = document.createElement('div'); summary.className = 'memory-summary'; summary.textContent = memory.summary || fallbackSummary(memory.text || memory.note);
  summaryBox.append(label, summary); card.appendChild(summaryBox);

  if (memory.note && memory.kind !== 'note') { const note = document.createElement('div'); note.className = 'saved-note'; note.textContent = `📝 ${memory.note}`; card.appendChild(note); }

  const allTags = unique([...(memory.tags || []), ...(memory.autoTags || []).slice(0, 4)]);
  if (allTags.length) {
    const tags = document.createElement('div'); tags.className = 'tags';
    allTags.slice(0, 7).forEach(tagText => { const t = document.createElement('span'); t.className = `tag${(memory.tags || []).includes(tagText) ? '' : ' auto'}`; t.textContent = `#${tagText}`; tags.appendChild(t); });
    card.appendChild(tags);
  }

  if (!options.compact) {
    const actions = document.createElement('div'); actions.className = 'memory-actions';
    const open = button(memory.kind === 'note' ? '📝 Note' : 'Open ↗');
    if (memory.kind === 'note') open.disabled = true; else open.addEventListener('click', () => chrome.tabs.create({ url: memory.url }));
    const edit = button('Edit'); edit.addEventListener('click', () => openMemoryEditor(memory.id));
    const related = button('Related'); related.addEventListener('click', () => showRelated(memory.id));
    const forget = button('Forget'); forget.addEventListener('click', () => deleteMemory(memory.id));
    actions.append(open, edit, related, forget); card.appendChild(actions);
  }
  return card;
}

async function toggleMemoryField(id, field) {
  state.memories = state.memories.map(memory => memory.id === id ? { ...memory, [field]: !memory[field] } : memory);
  await persistMemories();
  await renderCurrentView();
}

async function deleteMemory(id) {
  if (!confirm('Forget this memory?')) return;
  state.memories = state.memories.filter(memory => memory.id !== id);
  await persistMemories(); showToast('Memory forgotten'); await renderCurrentView();
}

function openMemoryEditor(id) {
  const memory = state.memories.find(m => m.id === id); if (!memory) return;
  state.editingMemoryId = id; els.memoryModalTitle.textContent = memory.title || 'Memory';
  els.memoryNoteInput.value = memory.kind === 'note' ? (memory.summary || '') : (memory.note || '');
  els.memoryTagsInput.value = (memory.tags || []).join(', ');
  els.memoryCollectionChecks.innerHTML = '';
  if (!state.collections.length) els.memoryCollectionChecks.appendChild(emptyInline('Create a collection first if you want to organize this memory.'));
  state.collections.forEach(collection => {
    const label = document.createElement('label'); label.className = 'check-item';
    const check = document.createElement('input'); check.type = 'checkbox'; check.value = collection.id; check.checked = (memory.collectionIds || []).includes(collection.id);
    const name = document.createElement('span'); name.textContent = collection.name; label.append(check, name); els.memoryCollectionChecks.appendChild(label);
  });
  openModal('memoryModal');
}

async function saveMemoryEdit() {
  const id = state.editingMemoryId; const memory = state.memories.find(m => m.id === id); if (!memory) return;
  const selectedCollections = [...els.memoryCollectionChecks.querySelectorAll('input[type="checkbox"]:checked')].map(input => input.value);
  const tags = parseTags(els.memoryTagsInput.value);
  state.memories = state.memories.map(m => {
    if (m.id !== id) return m;
    if (m.kind === 'note') return { ...m, summary: els.memoryNoteInput.value.trim(), text: els.memoryNoteInput.value.trim(), tags, collectionIds: selectedCollections, autoTags: extractTagsFromText(`${m.title} ${els.memoryNoteInput.value}`) };
    return { ...m, note: els.memoryNoteInput.value.trim(), tags, collectionIds: selectedCollections };
  });
  await persistMemories(); closeModal('memoryModal'); showToast('Memory updated'); await renderCurrentView();
}

function showRelated(id) {
  const target = state.memories.find(m => m.id === id); if (!target) return;
  const related = state.memories.filter(m => m.id !== id).map(memory => ({ memory, similarity: memorySimilarity(target, memory) })).filter(x => x.similarity > 0).sort((a,b) => b.similarity - a.similarity).slice(0, 6);
  els.relatedModalTitle.textContent = `Related to “${target.title || 'memory'}”`; els.relatedList.innerHTML = '';
  if (!related.length) els.relatedList.appendChild(emptyBlock('No strong connections yet.'));
  related.forEach(item => {
    const wrap = document.createElement('div'); wrap.style.marginBottom = '8px';
    const card = createMemoryCard({ ...item.memory, matchPercent: Math.min(99, Math.round(item.similarity * 100)) }, { compact: true }); wrap.appendChild(card); els.relatedList.appendChild(wrap);
  });
  openModal('relatedModal');
}

function memorySimilarity(a, b) {
  const setA = new Set([normalize(a.topic), ...(a.tags || []).map(normalize), ...(a.autoTags || []).map(normalize), ...tokenize(a.title || '').slice(0,5)]);
  const setB = new Set([normalize(b.topic), ...(b.tags || []).map(normalize), ...(b.autoTags || []).map(normalize), ...tokenize(b.title || '').slice(0,5)]);
  setA.delete(''); setB.delete('');
  const intersection = [...setA].filter(x => setB.has(x)).length; const union = new Set([...setA, ...setB]).size;
  return union ? intersection / union : 0;
}

// ---------------- Timeline ----------------
function renderTimeline() {
  const memories = state.memories.filter(m => state.timelineRange === 'all' || isInRange(m.savedAt, state.timelineRange)).sort(memorySort);
  els.timelineList.innerHTML = '';
  if (!memories.length) { els.timelineList.appendChild(emptyBlock('No memories in this time range.')); return; }
  const groups = groupBy(memories, m => dateKey(new Date(m.savedAt)));
  Object.entries(groups).forEach(([key, items]) => {
    const day = document.createElement('section'); day.className = 'timeline-day';
    const title = document.createElement('div'); title.className = 'timeline-day-title'; title.textContent = friendlyDate(new Date(`${key}T12:00:00`)); day.appendChild(title);
    items.sort(memorySort).forEach((memory, index) => {
      const item = document.createElement('div'); item.className = 'timeline-item';
      const time = document.createElement('div'); time.className = 'timeline-time'; time.textContent = new Date(memory.savedAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
      const dotWrap = document.createElement('div'); dotWrap.className = 'timeline-dot-wrap'; const dot = document.createElement('div'); dot.className = 'timeline-dot'; dotWrap.appendChild(dot); if (index < items.length - 1) { const line = document.createElement('div'); line.className = 'timeline-line'; dotWrap.appendChild(line); }
      const content = document.createElement('div'); content.className = 'timeline-content'; const strong = document.createElement('strong'); strong.textContent = memory.title || 'Untitled'; const meta = document.createElement('span'); meta.textContent = `${memory.topic || 'General'} • ${memory.kind === 'note' ? 'Quick note' : cleanDomain(memory.hostname)}`; content.append(strong, meta); content.addEventListener('click', () => openMemoryEditor(memory.id));
      item.append(time, dotWrap, content); day.appendChild(item);
    }); els.timelineList.appendChild(day);
  });
}

// ---------------- Topics & graph ----------------
function renderTopics() {
  const counts = countBy(state.memories, m => m.topic || 'General'); const entries = topEntries(counts, 30); const max = Math.max(1, ...entries.map(([,v]) => v));
  els.topicCards.innerHTML = '';
  if (!entries.length) els.topicCards.appendChild(emptyBlock('No topics yet.'));
  entries.forEach(([topic, count]) => {
    const card = document.createElement('div'); card.className = 'topic-card';
    const name = document.createElement('strong'); name.textContent = topic; const meta = document.createElement('span'); meta.textContent = `${count} memor${count === 1 ? 'y' : 'ies'}`;
    const meter = document.createElement('div'); meter.className = 'topic-meter'; const fill = document.createElement('i'); fill.style.width = `${(count/max)*100}%`; meter.appendChild(fill); card.append(name, meta, meter); card.addEventListener('click', () => showTopicDetail(topic)); els.topicCards.appendChild(card);
  });
  renderTopicGraph();
}

function showTopicDetail(topic) {
  const memories = state.memories.filter(m => (m.topic || 'General') === topic).sort(memorySort);
  els.topicDetailTitle.textContent = `${topic} — ${memories.length}`; renderMemoryCards(els.topicDetailList, memories, { limit: 30 }); els.topicDetailPanel.classList.remove('hidden'); els.topicDetailPanel.scrollIntoView({ behavior:'smooth', block:'start' });
}

function renderTopicGraph() {
  els.topicGraph.innerHTML = '';
  const tagCounts = {};
  state.memories.forEach(m => unique([m.topic, ...(m.tags||[]), ...(m.autoTags||[]).slice(0,4)].filter(Boolean).map(normalize)).forEach(tag => tagCounts[tag] = (tagCounts[tag] || 0) + 1));
  const nodes = topEntries(tagCounts, 10).filter(([,count]) => count >= 1).map(([name,count]) => ({name,count}));
  if (!nodes.length) { els.topicGraph.appendChild(emptyBlock('Browse more pages to build your memory graph.')); return; }
  const nodeNames = new Set(nodes.map(n => n.name)); const edgeCounts = {};
  state.memories.forEach(m => {
    const tags = unique([m.topic, ...(m.tags||[]), ...(m.autoTags||[]).slice(0,4)].filter(Boolean).map(normalize)).filter(t => nodeNames.has(t));
    for (let i=0;i<tags.length;i++) for (let j=i+1;j<tags.length;j++) { const key = [tags[i],tags[j]].sort().join('|'); edgeCounts[key] = (edgeCounts[key] || 0) + 1; }
  });
  const width = 560, height = 270, cx = width/2, cy = height/2, radius = 92;
  nodes.forEach((node,index) => { const angle = (Math.PI*2*index/nodes.length)-Math.PI/2; node.x = cx + Math.cos(angle)*radius; node.y = cy + Math.sin(angle)*radius; });
  const svg = svgEl('svg'); svg.setAttribute('viewBox', `0 0 ${width} ${height}`); svg.setAttribute('width', width); svg.setAttribute('height', height);
  Object.entries(edgeCounts).sort((a,b)=>b[1]-a[1]).slice(0,18).forEach(([key,count]) => { const [a,b] = key.split('|'); const na=nodes.find(n=>n.name===a), nb=nodes.find(n=>n.name===b); if(!na||!nb)return; const line=svgEl('line'); line.setAttribute('x1',na.x); line.setAttribute('y1',na.y); line.setAttribute('x2',nb.x); line.setAttribute('y2',nb.y); line.setAttribute('class','graph-edge'); line.setAttribute('stroke-width', String(Math.min(3, .6 + count*.4))); svg.appendChild(line); });
  const maxCount = Math.max(...nodes.map(n=>n.count));
  nodes.forEach(node => { const group=svgEl('g'); group.setAttribute('class','graph-node'); const circle=svgEl('circle'); circle.setAttribute('cx',node.x); circle.setAttribute('cy',node.y); circle.setAttribute('r',String(10 + (node.count/maxCount)*8)); circle.setAttribute('fill','rgba(117,103,255,.28)'); circle.setAttribute('stroke','#8276ff'); const text=svgEl('text'); text.setAttribute('x',node.x); text.setAttribute('y',node.y+29); text.setAttribute('text-anchor','middle'); text.setAttribute('class','graph-label'); text.textContent=node.name.length>13?`${node.name.slice(0,12)}…`:node.name; group.append(circle,text); group.addEventListener('click',()=>searchByTopicTerm(node.name)); svg.appendChild(group); });
  els.topicGraph.appendChild(svg);
}

async function searchByTopicTerm(term) { await switchView('memories'); els.memorySearch.value = term; renderMemorySearch(); }

// ---------------- Research Sessions ----------------
function buildSessions() {
  const gapMs = Math.max(5, Number(state.settings.sessionGapMinutes) || 35) * 60000;
  const pages = state.memories.filter(m => m.kind !== 'note').slice().sort((a,b)=>a.savedAt-b.savedAt);
  const raw=[]; let current=[];
  pages.forEach(memory => {
    if (!current.length) { current=[memory]; return; }
    const previous=current[current.length-1];
    if (memory.savedAt - previous.savedAt <= gapMs) current.push(memory);
    else { raw.push(current); current=[memory]; }
  }); if(current.length) raw.push(current);
  return raw.map((memories,index) => {
    const topics=countBy(memories,m=>m.topic||'General'); const topic=topEntries(topics,1)[0]?.[0]||'General';
    return { id:`session-${index}-${memories[0]?.savedAt}`, memories, start:memories[0].savedAt, end:memories[memories.length-1].savedAt, topic, domains:new Set(memories.map(m=>cleanDomain(m.hostname)).filter(Boolean)), activeSeconds:sum(memories,m=>Number(m.activeSeconds)||0) };
  }).filter(session => session.memories.length >= 2).sort((a,b)=>b.end-a.end);
}

function renderSessions() {
  const sessions=buildSessions(); els.sessionList.innerHTML=''; if(!sessions.length){els.sessionList.appendChild(emptyBlock('No multi-page research sessions yet. Browse a few related pages close together.'));return;}
  sessions.slice(0,40).forEach(session => {
    const card=document.createElement('div'); card.className='session-card'; const top=document.createElement('div'); top.className='session-top'; const title=document.createElement('strong'); title.textContent=session.topic; const when=document.createElement('span'); when.textContent=`${friendlyDate(new Date(session.start))} • ${formatSessionTime(session.start,session.end)}`; top.append(title,when);
    const meta=document.createElement('div');meta.className='session-meta';[`${session.memories.length} pages`,`${session.domains.size} sites`,formatDuration(session.activeSeconds)].forEach(text=>meta.appendChild(chip(text)));
    const pages=document.createElement('div');pages.className='session-pages';session.memories.slice(-5).reverse().forEach(m=>{const p=document.createElement('button');p.className='session-page session-page-button';p.textContent=`• ${m.title}`;p.title='Open only this page';p.addEventListener('click',()=>chrome.tabs.create({url:m.url}));pages.appendChild(p);});
    const actions=document.createElement('div');actions.className='session-actions';const resume=button('▶ Resume this session');resume.addEventListener('click',()=>resumeResearchSession(session));const collection=button('＋ Save as Collection');collection.addEventListener('click',()=>saveSessionAsCollection(session));actions.append(resume,collection);card.append(top,meta,pages,actions);els.sessionList.appendChild(card);
  });
}

function resumeResearchSession(session) {
  const lastMemory = session?.memories?.[session.memories.length - 1];
  if (!lastMemory?.url) {
    showToast('No resumable page found in this session');
    return;
  }
  chrome.tabs.create({ url: lastMemory.url });
  showToast(`Resuming: ${lastMemory.title || 'last page'}`);
}

async function saveSessionAsCollection(session) {
  const name=`${session.topic} — ${new Date(session.start).toLocaleDateString()}`; const collection={id:makeId('col'),name,description:`Research session with ${session.memories.length} pages`,createdAt:Date.now()}; state.collections.unshift(collection); const ids=new Set(session.memories.map(m=>m.id)); state.memories=state.memories.map(m=>ids.has(m.id)?{...m,collectionIds:unique([...(m.collectionIds||[]),collection.id])}:m); await Promise.all([persistCollections(),persistMemories()]);showToast('Session saved as collection');renderSessions();
}

// ---------------- Collections ----------------
function renderCollections() {
  els.collectionList.innerHTML='';
  if(!state.collections.length){els.collectionList.appendChild(emptyBlock('Create collections for projects, exams, read-later lists, or research.'));return;}
  state.collections.forEach(collection=>{
    const count=state.memories.filter(m=>(m.collectionIds||[]).includes(collection.id)).length; const card=document.createElement('div');card.className='collection-card';const name=document.createElement('strong');name.textContent=`📁 ${collection.name}`;const meta=document.createElement('span');meta.textContent=`${count} memories${collection.description?` • ${collection.description}`:''}`;card.append(name,meta);card.addEventListener('click',()=>showCollectionDetail(collection.id));els.collectionList.appendChild(card);
  });
}

function showCollectionDetail(id) { const collection=state.collections.find(c=>c.id===id);if(!collection)return;const memories=state.memories.filter(m=>(m.collectionIds||[]).includes(id)).sort(memorySort);els.collectionDetailTitle.textContent=`${collection.name} — ${memories.length}`;renderMemoryCards(els.collectionDetailList,memories,{limit:60});els.collectionDetailPanel.classList.remove('hidden');els.collectionDetailPanel.scrollIntoView({behavior:'smooth',block:'start'}); }

async function createCollection() { const name=els.collectionNameInput.value.trim();if(!name){showToast('Give the collection a name');return;}state.collections.unshift({id:makeId('col'),name,description:els.collectionDescriptionInput.value.trim(),createdAt:Date.now()});await persistCollections();els.collectionNameInput.value='';els.collectionDescriptionInput.value='';closeModal('collectionModal');showToast('Collection created');renderCollections(); }

// ---------------- Quick Notes ----------------
function openQuickNote(){els.quickNoteTitle.value='';els.quickNoteText.value='';els.quickNoteTags.value='';openModal('quickNoteModal');setTimeout(()=>els.quickNoteTitle.focus(),50);}

async function saveQuickNote(){const title=els.quickNoteTitle.value.trim();const text=els.quickNoteText.value.trim();if(!title&&!text){showToast('Write a title or note first');return;}const id=makeId('note');const tags=parseTags(els.quickNoteTags.value);const memory={id,kind:'note',title:title||'Quick note',url:`browsermind://note/${id}`,hostname:'',description:'',headings:[],text,summary:text||title,wordCount:tokenize(text).length,savedAt:Date.now(),firstVisited:Date.now(),lastVisited:Date.now(),visitCount:1,activeSeconds:0,favorite:false,pinned:false,note:'',tags,autoTags:extractTagsFromText(`${title} ${text}`),topic:classifyTextTopic(`${title} ${text} ${tags.join(' ')}`),collectionIds:[]};state.memories.unshift(memory);await persistMemories();closeModal('quickNoteModal');showToast('Quick memory saved');await renderCurrentView();}

// ---------------- Insights ----------------
function renderInsights(){renderInsightStats();renderHeatmap();renderWeeklyReport();renderActivityPatterns();}

function renderInsightStats(){const pages=state.memories.filter(m=>m.kind!=='note');const uniqueDomains=new Set(pages.map(m=>cleanDomain(m.hostname)).filter(Boolean)).size;const topics=new Set(state.memories.map(m=>m.topic).filter(Boolean)).size;const active=sum(pages,m=>Number(m.activeSeconds)||0);els.insightStats.innerHTML='';[['Pages',pages.length,'remembered'],['Websites',uniqueDomains,'unique domains'],['Topics',topics,'knowledge areas'],['Active time',formatDuration(active),'tracked locally']].forEach(x=>els.insightStats.appendChild(statCard(...x)));}

function renderHeatmap(){els.heatmap.innerHTML='';const today=startOfDay(new Date());const start=new Date(today.getTime()-83*86400000);for(let i=0;i<84;i++){const day=new Date(start.getTime()+i*86400000);const count=state.memories.filter(m=>sameDay(new Date(m.savedAt),day)).length;const cell=document.createElement('div');cell.className=`heat-cell ${heatClass(count)}`;cell.title=`${day.toLocaleDateString()}: ${count} memories`;els.heatmap.appendChild(cell);}}
function heatClass(count){if(count<=0)return 'h0';if(count<=2)return 'h1';if(count<=5)return 'h2';if(count<=9)return 'h3';return 'h4';}

function renderWeeklyReport(){const week=filterByRange(state.memories,'week');const pages=week.filter(m=>m.kind!=='note');const domains=new Set(pages.map(m=>cleanDomain(m.hostname)).filter(Boolean));const topics=countBy(week,m=>m.topic||'General');const topTopic=topEntries(topics,1)[0]?.[0]||'—';const favorites=week.filter(m=>m.favorite).length;const notes=week.filter(m=>m.note||m.kind==='note').length;const active=sum(week,m=>Number(m.activeSeconds)||0);els.weeklyReportRange.textContent=`${new Date(Date.now()-6*86400000).toLocaleDateString()} – ${new Date().toLocaleDateString()}`;els.weeklyReport.innerHTML='';const grid=document.createElement('div');grid.className='report-grid';[['Memories',week.length],['Websites',domains.size],['Top topic',topTopic],['Active time',formatDuration(active)],['Favorites',favorites],['Notes',notes]].forEach(([label,value])=>{const item=document.createElement('div');item.className='report-item';const strong=document.createElement('strong');strong.textContent=value;const span=document.createElement('span');span.textContent=label;item.append(strong,span);grid.appendChild(item);});els.weeklyReport.appendChild(grid);}

function renderActivityPatterns(){const memories=state.memories;if(!memories.length){els.activityPatterns.innerHTML='';els.activityPatterns.appendChild(emptyInline('Not enough data yet.'));return;}const hourCounts={};const dayCounts={};memories.forEach(m=>{const d=new Date(m.savedAt);hourCounts[d.getHours()]=(hourCounts[d.getHours()]||0)+1;const day=d.toLocaleDateString(undefined,{weekday:'long'});dayCounts[day]=(dayCounts[day]||0)+1;});const bestHour=Number(topEntries(hourCounts,1)[0]?.[0]??0);const bestDay=topEntries(dayCounts,1)[0]?.[0]||'—';const earliest=Math.min(...memories.map(m=>m.savedAt));const days=Math.max(1,Math.ceil((Date.now()-earliest)/86400000));const avg=(memories.length/days).toFixed(1);const avgWords=memories.filter(m=>m.wordCount).length?Math.round(sum(memories,m=>Number(m.wordCount)||0)/memories.filter(m=>m.wordCount).length):0;els.activityPatterns.innerHTML='';const grid=document.createElement('div');grid.className='pattern-grid';[['Most active hour',`${formatHour(bestHour)}–${formatHour((bestHour+1)%24)}`],['Most active day',bestDay],['Average memories/day',avg],['Average page size',avgWords?`${avgWords} words`:'—']].forEach(([label,value])=>{const item=document.createElement('div');item.className='pattern-item';const strong=document.createElement('strong');strong.textContent=value;const span=document.createElement('span');span.textContent=label;item.append(strong,span);grid.appendChild(item);});els.activityPatterns.appendChild(grid);}

// ---------------- Settings & privacy ----------------
function renderSettings(){renderTrackingButtons();els.weeklyGoalInput.value=state.settings.weeklyGoal;els.sessionGapInput.value=state.settings.sessionGapMinutes;els.retentionSelect.value=String(state.settings.retentionDays||0);els.excludedDomainsInput.value=(state.settings.excludedDomains||[]).join('\n');}
function renderTrackingButtons(){const enabled=Boolean(state.settings.trackingEnabled);[els.trackingToggle,els.settingsTrackingToggle].forEach(el=>{el.textContent=enabled?'● ON':'● PAUSED';el.style.color=enabled?'#31d49a':'#ff6b7f';});}
async function toggleTracking(){state.settings.trackingEnabled=!state.settings.trackingEnabled;await persistSettings();renderTrackingButtons();showToast(state.settings.trackingEnabled?'Memory tracking enabled':'Memory tracking paused');}
async function savePrivacySettings(){state.settings.weeklyGoal=clamp(Number(els.weeklyGoalInput.value)||30,1,500);state.settings.sessionGapMinutes=clamp(Number(els.sessionGapInput.value)||35,5,180);state.settings.retentionDays=Number(els.retentionSelect.value)||0;state.settings.excludedDomains=els.excludedDomainsInput.value.split(/\n|,/).map(v=>v.trim()).filter(Boolean);await persistSettings();applyRetentionLocally();showToast('Privacy settings saved');}
async function applyRetentionLocally(){const days=Number(state.settings.retentionDays)||0;if(!days)return;const cutoff=Date.now()-days*86400000;state.memories=state.memories.filter(m=>m.favorite||m.pinned||m.savedAt>=cutoff);await persistMemories();}

function exportBackup(){const backup={app:'BrowserMind',version:'0.4.0',exportedAt:new Date().toISOString(),memories:state.memories,collections:state.collections,settings:state.settings};const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`browsermind-backup-${dateKey(new Date())}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);showToast('Backup exported');}

async function importBackup(event){const file=event.target.files?.[0];event.target.value='';if(!file)return;try{const parsed=JSON.parse(await file.text());if(!Array.isArray(parsed.memories))throw new Error('Invalid BrowserMind backup');const replace=confirm('Replace your current BrowserMind data? Choose Cancel to merge instead.');if(replace){state.memories=parsed.memories;state.collections=Array.isArray(parsed.collections)?parsed.collections:[];state.settings={...DEFAULT_SETTINGS,...(parsed.settings||{})};}else{const byKey=new Map(state.memories.map(m=>[m.url||m.id,m]));parsed.memories.forEach(m=>byKey.set(m.url||m.id,m));state.memories=[...byKey.values()].sort(memorySort);const cols=new Map(state.collections.map(c=>[c.id,c]));(parsed.collections||[]).forEach(c=>cols.set(c.id,c));state.collections=[...cols.values()];}await chrome.storage.local.set({memories:state.memories,collections:state.collections,settings:state.settings});showToast('Backup imported');await renderCurrentView();}catch(error){alert(`Could not import backup: ${error.message}`);}}

async function cleanDuplicates(){const before=state.memories.length;const map=new Map();state.memories.sort(memorySort).forEach(memory=>{const key=memory.kind==='note'?memory.id:memory.url;if(!map.has(key))map.set(key,memory);});state.memories=[...map.values()].sort(memorySort);await persistMemories();showToast(`Removed ${before-state.memories.length} duplicate${before-state.memories.length===1?'':'s'}`);}

async function deleteRange(range){const label=range==='today'?'today':'the last 7 days';if(!confirm(`Delete memories from ${label}? Favorites and pins will also be deleted.`))return;state.memories=state.memories.filter(m=>!isInRange(m.savedAt,range));await persistMemories();showToast(`Deleted ${label}`);await renderCurrentView();}
async function deleteEverything(){if(!confirm('Delete ALL BrowserMind memories and collections? This cannot be undone.'))return;if(!confirm('Final confirmation: permanently erase all BrowserMind data?'))return;state.memories=[];state.collections=[];await chrome.storage.local.set({memories:[],collections:[]});showToast('BrowserMind data cleared');await renderCurrentView();}

// ---------------- View refresh ----------------
async function renderCurrentView(){await refreshData();if(state.currentView==='dashboard')renderDashboard();if(state.currentView==='memories'){populateDomainFilter();renderMemorySearch();}if(state.currentView==='timeline')renderTimeline();if(state.currentView==='topics')renderTopics();if(state.currentView==='sessions')renderSessions();if(state.currentView==='collections')renderCollections();if(state.currentView==='insights')renderInsights();if(state.currentView==='settings')renderSettings();}

// ---------------- Search/query helpers ----------------
function extractSearchTerms(query){const stop=new Set(['what','did','read','about','find','show','tell','me','my','the','this','that','from','last','week','weeks','today','yesterday','month','months','day','days','recent','recently','article','articles','page','pages','website','websites','please','something','past','any','time','গত','সপ্তাহ','মাস','আজ','গতকাল','নিয়ে','নিয়ে','কি','কী','পড়েছিলাম','পড়েছিলাম','দেখেছিলাম','আমাকে','আমার','আমি','খুঁজে','দাও']);return unique((normalize(query).match(/[a-z0-9+#._-]+|[\u0980-\u09FF]+/g)||[]).filter(word=>word.length>1&&!stop.has(word))).slice(0,14);}
function parseTimeWindow(query){const text=normalize(query);if(text.includes('today')||text.includes('আজ'))return 'today';if(text.includes('yesterday')||text.includes('গতকাল'))return 'yesterday';if(text.includes('last week')||text.includes('past week')||text.includes('last 7 days')||text.includes('গত সপ্তাহ')||text.includes('শেষ ৭ দিন'))return 'week';if(text.includes('last month')||text.includes('past month')||text.includes('last 30 days')||text.includes('গত মাস'))return 'month';return 'all';}
function isInRange(timestamp,range){const time=Number(timestamp)||0;const now=Date.now();if(range==='today')return sameDay(new Date(time),new Date());if(range==='yesterday'){const yesterday=new Date(Date.now()-86400000);return sameDay(new Date(time),yesterday);}if(range==='week')return time>=now-7*86400000;if(range==='month')return time>=now-30*86400000;return true;}
function filterByRange(memories,range){return memories.filter(m=>isInRange(m.savedAt,range));}

// ---------------- Topic helpers for quick notes ----------------
function extractTagsFromText(text){const stop=new Set(['the','and','for','that','this','with','from','have','your','about','into','what','when','where','note','idea','একটি','এই','এবং','করে','থেকে','জন্য']);const freq={};tokenize(text).forEach(word=>{if(word.length<3||stop.has(word))return;freq[word]=(freq[word]||0)+1;});return topEntries(freq,6).map(([word])=>word);}
function classifyTextTopic(text){const s=normalize(text);const groups={'Programming':['javascript','python','java','code','programming','algorithm','github','react'],'Networking':['tcp','udp','network','routing','congestion','dns','http','subnet'],'Cybersecurity':['security','cyber','phishing','malware','pentest','vulnerability','exploit'],'AI & ML':['ai','machine learning','neural','llm','model','transformer'],'Database':['database','sql','mysql','postgres','mongodb'],'Research':['research','paper','journal','citation','dataset'],'Education':['exam','course','lecture','tutorial','study','university']};let best='General',score=0;Object.entries(groups).forEach(([topic,keywords])=>{const n=keywords.filter(k=>s.includes(k)).length;if(n>score){score=n;best=topic;}});return best;}

// ---------------- UI helpers ----------------
function statCard(label,value,sub){const card=document.createElement('div');card.className='stat-card';const strong=document.createElement('strong');strong.textContent=value;const span=document.createElement('span');span.textContent=label;const small=document.createElement('small');small.textContent=sub||'';card.append(strong,span,small);return card;}
function chip(text){const span=document.createElement('span');span.className='meta-chip';span.textContent=text;return span;}
function button(text){const btn=document.createElement('button');btn.textContent=text;return btn;}
function iconButton(text,title,active=false){const btn=document.createElement('button');btn.className=`tiny-icon${active?' active':''}`;btn.textContent=text;btn.title=title;return btn;}
function emptyBlock(text){const div=document.createElement('div');div.className='empty';const b=document.createElement('b');b.textContent='🧠';const span=document.createElement('span');span.textContent=text;div.append(b,span);return div;}
function emptyInline(text){const p=document.createElement('p');p.className='muted';p.textContent=text;return p;}
function openModal(id){$(id)?.classList.remove('hidden');}
function closeModal(id){$(id)?.classList.add('hidden');if(id==='memoryModal')state.editingMemoryId=null;}
function showToast(message){els.toast.textContent=message;els.toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>els.toast.classList.remove('show'),1800);}
function svgEl(name){return document.createElementNS('http://www.w3.org/2000/svg',name);}

// ---------------- General data helpers ----------------
function sortedMemories(){return state.memories.slice().sort(memorySort);}
function memorySort(a,b){return (Number(b.pinned)-Number(a.pinned))||(Number(b.savedAt)-Number(a.savedAt));}
function countBy(items,getKey){const out={};items.forEach(item=>{const key=getKey(item);if(!key)return;out[key]=(out[key]||0)+1;});return out;}
function groupBy(items,getKey){const out={};items.forEach(item=>{const key=getKey(item);(out[key]||(out[key]=[])).push(item);});return out;}
function topEntries(obj,n){return Object.entries(obj).sort((a,b)=>b[1]-a[1]).slice(0,n);}
function sum(items,getValue){return items.reduce((acc,item)=>acc+Number(getValue(item)||0),0);}
function unique(items){return [...new Set(items.filter(v=>v!==undefined&&v!==null&&String(v).trim()!==''))];}
function clamp(value,min,max){return Math.max(min,Math.min(max,value));}
function parseTags(value){return unique(String(value||'').split(',').map(v=>normalize(v)).filter(Boolean)).slice(0,14);}
function normalize(value){return String(value||'').toLowerCase().replace(/\s+/g,' ').trim();}
function tokenize(value){return normalize(value).match(/[a-z0-9+#._-]{2,}|[\u0980-\u09FF]{2,}/g)||[];}
function cleanDomain(value){return String(value||'').toLowerCase().replace(/^www\./,'');}
function getHostname(url){try{return new URL(url).hostname;}catch{return '';}}
function faviconURL(pageUrl){try{const url=new URL(chrome.runtime.getURL('/_favicon/'));url.searchParams.set('pageUrl',pageUrl);url.searchParams.set('size','32');return url.toString();}catch{return '';}}
function fallbackSummary(text){const clean=String(text||'').replace(/\s+/g,' ').trim();return clean?`${clean.slice(0,380)}${clean.length>380?'…':''}`:'No summary available.';}
function makeId(prefix){return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`;}
function sameDay(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();}
function startOfDay(date){return new Date(date.getFullYear(),date.getMonth(),date.getDate());}
function dateKey(date){const y=date.getFullYear();const m=String(date.getMonth()+1).padStart(2,'0');const d=String(date.getDate()).padStart(2,'0');return `${y}-${m}-${d}`;}
function lastNDays(n){const today=startOfDay(new Date());return Array.from({length:n},(_,i)=>new Date(today.getTime()-(n-1-i)*86400000));}
function friendlyDate(date){if(sameDay(date,new Date()))return 'Today';if(sameDay(date,new Date(Date.now()-86400000)))return 'Yesterday';return date.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:date.getFullYear()!==new Date().getFullYear()?'numeric':undefined});}
function formatRelative(timestamp){const diff=Date.now()-Number(timestamp||0);const min=Math.floor(diff/60000),hr=Math.floor(diff/3600000),day=Math.floor(diff/86400000);if(min<1)return 'Just now';if(min<60)return `${min}m ago`;if(hr<24)return `${hr}h ago`;if(day<7)return `${day}d ago`;return new Date(timestamp).toLocaleDateString();}
function formatDuration(seconds){const s=Math.max(0,Number(seconds)||0);if(s<60)return s?'<1m':'0m';const m=Math.round(s/60);if(m<60)return `${m}m`;const h=Math.floor(m/60),rem=m%60;return rem?`${h}h ${rem}m`:`${h}h`;}
function formatSessionTime(start,end){const a=new Date(start).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});const b=new Date(end).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});return `${a}–${b}`;}
function formatHour(hour){const d=new Date();d.setHours(hour,0,0,0);return d.toLocaleTimeString([],{hour:'numeric'});}
