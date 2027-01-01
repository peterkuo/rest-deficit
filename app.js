'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'rest-deficit.language';
const stateStorageKey = 'rest-deficit.state.v1';

const language = el('language');
const dialog = el('helpDialog');
const toast = el('toast');
let toastTimer = 0;

function showToast(message, durationMs = 2000) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = String(message ?? '');
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

// App State
const state = {
  view: 'home', // 'home' | 'quiz' | 'result'
  answers: Array(QUESTION_MAP.length).fill(null),
  currentIndex: 0,
  isAdvancing: false,
  isDemoResult: false,
  selectedAtlas: 'sensory',
  lastResultScores: null
};

function currentLangCode() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.answers) && parsed.answers.length === QUESTION_MAP.length) {
      state.answers = parsed.answers.map(v => (v >= 1 && v <= 5 ? Number(v) : null));
    }
    if (Number.isInteger(parsed.currentIndex) && parsed.currentIndex >= 0 && parsed.currentIndex < QUESTION_MAP.length) {
      state.currentIndex = parsed.currentIndex;
    }
    if (parsed.lastResultScores && typeof parsed.lastResultScores === 'object') {
      state.lastResultScores = parsed.lastResultScores;
    }
  } catch {}
}

function saveState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify({
      answers: state.answers,
      currentIndex: state.currentIndex,
      lastResultScores: state.lastResultScores
    }));
  } catch {}
}

function countAnswered() {
  return state.answers.filter(v => v !== null).length;
}

function computeResultFromScores(scoresMap, content) {
  const ordered = REST_ORDER.map(id => {
    const score = Math.max(0, Math.min(100, Math.round(Number(scoresMap[id] ?? 0))));
    return { id, score };
  });

  // Sort for Top 2 priority (desc by score, tie-break by REST_ORDER)
  const ranked = [...ordered].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return REST_ORDER.indexOf(a.id) - REST_ORDER.indexOf(b.id);
  });

  const overall = Math.round(ordered.reduce((sum, item) => sum + item.score, 0) / ordered.length);
  const verdict = overall === 0
    ? content.verdicts.zero
    : overall >= 62
      ? content.verdicts.high
      : overall >= 34
        ? content.verdicts.mid
        : content.verdicts.low;

  return {
    ordered,
    ranked,
    topTwo: ranked.slice(0, 2),
    overall,
    verdict
  };
}

function computeScoresFromAnswers() {
  const sums = {};
  const counts = {};
  for (const id of REST_ORDER) {
    sums[id] = 0;
    counts[id] = 0;
  }
  for (let i = 0; i < QUESTION_MAP.length; i++) {
    const val = state.answers[i] ?? 1;
    const type = QUESTION_MAP[i].type;
    sums[type] += (val - 1);
    counts[type] += 1;
  }
  const scores = {};
  for (const id of REST_ORDER) {
    const maxPts = counts[id] * 4;
    scores[id] = maxPts > 0 ? Math.round((sums[id] / maxPts) * 100) : 0;
  }
  return scores;
}

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Muji minimalist 7-row equal-segment energy deficit SVG gauge.
 * Fixed column layout guarantees labels never overlap bars or clip.
 */
function buildGaugeSVG(result, content, options = {}) {
  const interactive = Boolean(options.interactive);
  const activeId = options.activeId || '';
  const W = 400;
  const rowH = 44;
  const padTop = 6;
  const H = padTop + result.ordered.length * rowH + 6;
  const labelW = 114;
  const pctW = 46;
  const barX = labelW + 8;
  const barW = W - barX - pctW - 6;
  const segCount = 10;
  const segGap = 3.5;
  const segW = (barW - segGap * (segCount - 1)) / segCount;
  const topIds = new Set(result.topTwo.map(x => x.id));

  let rowsMarkup = '';
  for (let i = 0; i < result.ordered.length; i++) {
    const item = result.ordered[i];
    const info = content.types[item.id];
    const isTop = topIds.has(item.id) && item.score > 0;
    const isActive = interactive && activeId === item.id;
    const ry = padTop + i * rowH;
    const filledFloat = (item.score / 100) * segCount;

    let segs = '';
    for (let s = 0; s < segCount; s++) {
      const sx = (barX + s * (segW + segGap)).toFixed(1);
      const sy = (ry + 15).toFixed(1);
      const ratio = Math.max(0, Math.min(1, filledFloat - s));
      segs += `<rect x="${sx}" y="${sy}" width="${segW.toFixed(1)}" height="13" rx="3" fill="var(--surface-soft)"/>`;
      if (ratio > 0) {
        const fw = Math.max(4, segW * ratio).toFixed(1);
        const fillCol = isTop ? 'var(--warm)' : (item.score >= 50 ? 'var(--accent)' : 'var(--sage)');
        segs += `<rect x="${sx}" y="${sy}" width="${fw}" height="13" rx="3" fill="${fillCol}"/>`;
      }
    }

    const dot = isTop
      ? `<circle cx="10" cy="${ry + 21.5}" r="3.5" fill="var(--warm)"/>`
      : '';
    const labelX = isTop ? 19 : 6;
    const labelWeight = isTop ? '700' : '500';
    const pctColor = isTop ? 'var(--warm)' : 'var(--ink)';
    const rowAttrs = interactive
      ? `class="gauge-row-hit${isActive ? ' is-active' : ''}" data-rest-id="${item.id}" role="button" tabindex="0" aria-label="${escapeXml(info.name + ' ' + item.score + '%')} "`
      : '';

    rowsMarkup += `<g ${rowAttrs}>` +
      `<rect class="gauge-row-bg" x="0" y="${ry + 1}" width="${W}" height="${rowH - 2}" rx="8" fill="transparent"/>` +
      dot +
      `<text x="${labelX}" y="${ry + 26}" font-size="14.5" font-weight="${labelWeight}" fill="var(--ink)">${escapeXml(info.name)}</text>` +
      segs +
      `<text x="${W - 6}" y="${ry + 26}" text-anchor="end" font-size="14.5" font-weight="700" fill="${pctColor}" style="font-variant-numeric:tabular-nums">${item.score}%</text>` +
      `</g>`;
  }

  return `<svg class="gauge-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeXml(content.gaugeTitle)}">${rowsMarkup}</svg>`;
}

function getActiveResult(content) {
  const scores = state.isDemoResult
    ? SAMPLE_DEFICITS
    : (state.lastResultScores || computeScoresFromAnswers());
  return computeResultFromScores(scores, content);
}

function renderHome(content) {
  el('homePill').textContent = content.appSubtitle;
  el('homeHeadline').textContent = content.homeHeadline;
  el('homeLead').textContent = content.homeLead;
  el('startBtn').textContent = content.startBtn;

  const answered = countAnswered();
  const resumeBtn = el('resumeBtn');
  if (answered > 0 && answered < QUESTION_MAP.length) {
    resumeBtn.hidden = false;
    resumeBtn.textContent = content.resumeBtn.replace('{n}', String(Math.min(state.currentIndex + 1, QUESTION_MAP.length)));
  } else {
    resumeBtn.hidden = true;
  }

  const viewLastBtn = el('viewLastBtn');
  if (state.lastResultScores) {
    viewLastBtn.hidden = false;
    viewLastBtn.textContent = content.viewLastBtn;
  } else {
    viewLastBtn.hidden = true;
  }

  el('previewEyebrow').textContent = content.previewEyebrow;
  el('previewTitle').textContent = content.previewTitle;
  el('previewHint').textContent = content.previewHint;
  el('previewDemoBtn').textContent = content.previewDemoBtn;

  const sampleResult = computeResultFromScores(SAMPLE_DEFICITS, content);
  el('previewGaugeWrap').innerHTML = buildGaugeSVG(sampleResult, content, { interactive: false });
}

function renderQuiz(content) {
  const idx = state.currentIndex;
  const num = idx + 1;
  const total = QUESTION_MAP.length;
  const pct = Math.round((num / total) * 100);

  el('quizEyebrow').textContent = content.quizEyebrow;
  el('quizProgressNum').textContent = String(num).padStart(2, '0') + ' / ' + total;
  el('quizMobileProgress').textContent = content.quizProgressLabel.replace('{n}', String(num));
  el('quizProgressBar').setAttribute('aria-valuenow', String(num));
  el('quizProgressFill').style.width = pct + '%';
  el('quizMobileFill').style.width = pct + '%';
  el('quizSideTitle').textContent = content.quizSideTitle;
  el('quizSideHint').textContent = content.quizSideHint;

  el('prevBtn').textContent = content.prevBtn;
  el('mobilePrevBtn').textContent = content.prevBtn;
  el('quizHomeBtn').textContent = content.backHomeBtn;
  el('mobileHomeBtn').textContent = content.backHomeBtn;
  el('prevBtn').disabled = idx === 0;
  el('mobilePrevBtn').disabled = idx === 0;

  el('quizQuestion').textContent = content.questions[idx];

  const optionsWrap = el('quizOptions');
  optionsWrap.innerHTML = '';
  const selectedVal = state.answers[idx];

  for (const opt of content.scaleLabels) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'opt-btn' + (selectedVal === opt.value ? ' is-selected' : '');
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', selectedVal === opt.value ? 'true' : 'false');
    btn.dataset.val = String(opt.value);
    btn.innerHTML =
      `<span class="opt-key">${opt.value}</span>` +
      `<span class="opt-text-group">` +
        `<span class="opt-label">${escapeXml(opt.label)}</span>` +
        `<span class="opt-note">${escapeXml(opt.note)}</span>` +
      `</span>`;
    btn.onclick = () => selectAnswer(opt.value);
    optionsWrap.append(btn);
  }
}

function selectAnswer(value) {
  if (state.isAdvancing) return;
  state.isAdvancing = true;
  state.answers[state.currentIndex] = value;
  saveState();

  // Visually highlight the chosen option immediately
  for (const node of el('quizOptions').querySelectorAll('.opt-btn')) {
    const active = Number(node.dataset.val) === value;
    node.classList.toggle('is-selected', active);
    node.setAttribute('aria-checked', active ? 'true' : 'false');
  }

  const quizMain = document.querySelector('.quiz-main');
  if (quizMain) quizMain.classList.add('is-transitioning');

  setTimeout(() => {
    if (quizMain) quizMain.classList.remove('is-transitioning');
    if (state.currentIndex < QUESTION_MAP.length - 1) {
      state.currentIndex += 1;
      saveState();
      state.isAdvancing = false;
      renderQuiz(getRestContent(currentLangCode()));
    } else {
      state.lastResultScores = computeScoresFromAnswers();
      state.isDemoResult = false;
      saveState();
      const content = getRestContent(currentLangCode());
      const res = computeResultFromScores(state.lastResultScores, content);
      state.selectedAtlas = res.topTwo[0].id;
      state.isAdvancing = false;
      setView('result');
    }
  }, 220);
}

function renderAtlasDetail(content) {
  const id = REST_ORDER.includes(state.selectedAtlas) ? state.selectedAtlas : 'sensory';
  const info = content.types[id];
  const detail = el('atlasDetail');
  const iconSvg = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${REST_ICON_PATHS[id]}</svg>`;

  detail.innerHTML =
    `<div class="atlas-detail-head">` +
      `<h3 class="atlas-detail-title">${iconSvg}<span>${escapeXml(info.name)}</span><span class="priority-en">${escapeXml(info.en)}</span></h3>` +
    `</div>` +
    `<dl class="atlas-dl">` +
      `<div><dt>${escapeXml(content.atlasDefLabel)}</dt><dd>${escapeXml(info.definition)}</dd></div>` +
      `<div><dt>${escapeXml(content.atlasSignalLabel)}</dt><dd>${escapeXml(info.signals)}</dd></div>` +
      `<div><dt>${escapeXml(content.atlasMicroLabel)}</dt><dd>${escapeXml(info.microHabit)}</dd></div>` +
    `</dl>`;

  for (const chip of el('atlasChips').querySelectorAll('.atlas-chip')) {
    chip.setAttribute('aria-selected', chip.dataset.restId === id ? 'true' : 'false');
  }

  for (const row of el('resultGaugeWrap').querySelectorAll('.gauge-row-hit')) {
    row.classList.toggle('is-active', row.dataset.restId === id);
  }
}

function renderResult(content) {
  const result = getActiveResult(content);
  if (!REST_ORDER.includes(state.selectedAtlas)) {
    state.selectedAtlas = result.topTwo[0].id;
  }

  const demoBanner = el('demoBanner');
  demoBanner.hidden = !state.isDemoResult;
  el('demoBannerText').textContent = content.demoBanner;
  el('startOwnBtn').textContent = content.startOwnBtn;

  el('resultEyebrow').textContent = content.resultEyebrow;
  el('resultTitle').textContent = content.appTitle;
  el('overallLabel').textContent = content.overallLabel;
  const overallNode = el('overallScore');
  overallNode.textContent = result.overall + '%';
  overallNode.classList.toggle('is-calm', result.overall < 45);
  el('resultVerdict').textContent = result.verdict;

  el('gaugeTitle').textContent = content.gaugeTitle;
  el('gaugeHint').textContent = content.gaugeHint;
  const gaugeWrap = el('resultGaugeWrap');
  gaugeWrap.innerHTML = buildGaugeSVG(result, content, { interactive: true, activeId: state.selectedAtlas });

  for (const row of gaugeWrap.querySelectorAll('.gauge-row-hit')) {
    const activate = () => {
      state.selectedAtlas = row.dataset.restId;
      renderAtlasDetail(getRestContent(currentLangCode()));
    };
    row.addEventListener('click', activate);
    row.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        activate();
      }
    });
  }

  el('downloadCardLabel').textContent = content.downloadCardBtn;
  el('resultShareBtn').textContent = content.shareResultBtn;
  el('retakeBtn').textContent = content.retakeBtn;

  const isBalanced = result.overall === 0;
  el('topTwoTitle').textContent = isBalanced ? content.balancedTitle : content.topTwoTitle;
  const balancedLead = el('balancedLead');
  balancedLead.hidden = !isBalanced;
  balancedLead.textContent = content.balancedLead;

  const priorityWrap = el('priorityCards');
  priorityWrap.innerHTML = '';
  result.topTwo.forEach((item, idx) => {
    const info = content.types[item.id];
    const badge = idx === 0 ? content.priorityBadge1 : content.priorityBadge2;
    const card = document.createElement('article');
    card.className = 'priority-item';
    card.innerHTML =
      `<div class="priority-item-head">` +
        `<span class="pill-tag warm">${escapeXml(badge)}</span>` +
        `<span class="priority-score">${item.score}%</span>` +
      `</div>` +
      `<div class="priority-name-row">` +
        `<h3 class="priority-name">${escapeXml(info.name)}</h3>` +
        `<span class="priority-en">${escapeXml(info.en)} · ${escapeXml(info.short)}</span>` +
      `</div>` +
      `<p class="priority-insight">${escapeXml(info.insight)}</p>` +
      `<div class="action-label">${escapeXml(content.rechargeHeading)}</div>` +
      `<ul class="action-list">` +
        `<li>${escapeXml(info.actions[0])}</li>` +
        `<li>${escapeXml(info.actions[1])}</li>` +
      `</ul>`;
    priorityWrap.append(card);
  });

  // 7-type Atlas chips
  el('atlasTitle').textContent = content.atlasTitle;
  el('atlasSub').textContent = content.atlasSub;
  const chipsWrap = el('atlasChips');
  chipsWrap.innerHTML = '';
  for (const id of REST_ORDER) {
    const info = content.types[id];
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'atlas-chip';
    chip.setAttribute('role', 'tab');
    chip.dataset.restId = id;
    chip.setAttribute('aria-selected', state.selectedAtlas === id ? 'true' : 'false');
    chip.textContent = info.name;
    chip.onclick = () => {
      state.selectedAtlas = id;
      renderAtlasDetail(getRestContent(currentLangCode()));
    };
    chipsWrap.append(chip);
  }
  renderAtlasDetail(content);
}

function setView(nextView) {
  state.view = nextView;
  el('viewHome').hidden = nextView !== 'home';
  el('viewQuiz').hidden = nextView !== 'quiz';
  el('viewResult').hidden = nextView !== 'result';
  renderAll();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function renderAll() {
  const code = currentLangCode();
  const content = getRestContent(code);
  document.title = content.appTitle + ' · TaiOne';
  el('brandTitle').textContent = content.appTitle;
  el('disclaimerNote').textContent = content.disclaimer;

  if (state.view === 'home') renderHome(content);
  else if (state.view === 'quiz') renderQuiz(content);
  else if (state.view === 'result') renderResult(content);
}

function translate() {
  const code = currentLangCode();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  el('share').setAttribute('aria-label', t.share);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'rest-deficit', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderAll();
}

async function performShare(customText) {
  const code = currentLangCode();
  const t = messages[code];
  const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
  const title = document.title;
  const text = customText || title;
  const summary = url ? `${text} ${url}` : text;

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(url ? { title, text, url } : { title, text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(summary);
      showToast(t.shareCopied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = summary;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.shareCopied : t.shareFailed);
  } catch {
    showToast(t.shareFailed);
  }
}

function buildResultShareText() {
  const content = getRestContent(currentLangCode());
  const result = getActiveResult(content);
  if (result.overall === 0) {
    return content.shareBalancedTemplate.replace('{overall}', String(result.overall));
  }
  const t1 = content.types[result.topTwo[0].id].name;
  const t2 = content.types[result.topTwo[1].id].name;
  return content.shareSummaryTemplate
    .replace('{overall}', String(result.overall))
    .replace('{t1}', t1)
    .replace('{s1}', String(result.topTwo[0].score))
    .replace('{t2}', t2)
    .replace('{s2}', String(result.topTwo[1].score));
}

function startFreshQuiz() {
  state.answers = Array(QUESTION_MAP.length).fill(null);
  state.currentIndex = 0;
  state.isAdvancing = false;
  state.isDemoResult = false;
  saveState();
  setView('quiz');
}

function goPrevQuestion() {
  if (state.isAdvancing || state.currentIndex <= 0) return;
  state.currentIndex -= 1;
  saveState();
  renderQuiz(getRestContent(currentLangCode()));
}

function downloadPrescriptionCard() {
  const content = getRestContent(currentLangCode());
  const result = getActiveResult(content);
  try {
    const canvas = renderPrescriptionCard(result, content);
    const link = document.createElement('a');
    link.download = 'rest-deficit-prescription.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast(content.cardDownloaded);
  } catch {
    showToast(content.cardFailed);
  }
}

// Wire controls
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();
el('share').onclick = () => performShare(state.view === 'result' ? buildResultShareText() : '');
el('startBtn').onclick = () => startFreshQuiz();
el('resumeBtn').onclick = () => setView('quiz');
el('viewLastBtn').onclick = () => {
  state.isDemoResult = false;
  const content = getRestContent(currentLangCode());
  const res = getActiveResult(content);
  state.selectedAtlas = res.topTwo[0].id;
  setView('result');
};
el('previewDemoBtn').onclick = () => {
  state.isDemoResult = true;
  state.selectedAtlas = 'sensory';
  setView('result');
};
el('prevBtn').onclick = goPrevQuestion;
el('mobilePrevBtn').onclick = goPrevQuestion;
el('quizHomeBtn').onclick = () => setView('home');
el('mobileHomeBtn').onclick = () => setView('home');
el('startOwnBtn').onclick = () => startFreshQuiz();
el('retakeBtn').onclick = () => startFreshQuiz();
el('resultShareBtn').onclick = () => performShare(buildResultShareText());
el('downloadCardBtn').onclick = downloadPrescriptionCard;

// Keyboard shortcuts during quiz (1-5 to answer, ArrowLeft/Backspace for prev)
document.addEventListener('keydown', ev => {
  if (dialog && dialog.open) return;
  if (state.view !== 'quiz') return;
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  if (ev.key >= '1' && ev.key <= '5') {
    ev.preventDefault();
    selectAnswer(Number(ev.key));
  } else if (ev.key === 'ArrowLeft' || ev.key === 'Backspace') {
    if (state.currentIndex > 0) {
      ev.preventDefault();
      goPrevQuestion();
    }
  }
});

// Prevent PWA auto-reload while user is actively answering quiz
globalThis.webAppCanReload = () => state.view !== 'quiz';

// Boot
loadSavedState();
translate();
