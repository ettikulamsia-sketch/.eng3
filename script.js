// script.js for Kerala Plus One English — Unit V: Tastes and Trails

const CHAPTER_TABS_EL = document.getElementById('chapter-tabs');
const CHAPTER_CARD_EL = document.getElementById('chapter-card');
const HOVER_TOGGLE_BTN = document.getElementById('hover-toggle-btn');
const HOVER_TOGGLE_DOT = document.getElementById('hover-toggle-dot');
const HOVER_TOGGLE_TEXT = document.getElementById('hover-toggle-text');
const HOVER_HINT_EL = document.getElementById('hover-hint');
const TOOLTIP_EL = document.getElementById('meaning-tooltip');
const TOOLTIP_ML_EL = document.getElementById('tt-malayalam');

let activeTermEl = null;

function splitIntoSentences(text) {
  const cleaned = text.trim();
  if (!cleaned) return [];

  const matches = cleaned.match(
    /[^.!?…]+(?:[.!?…]+(?:["”’')\]*])?|\s*$)/g
  );
  if (!matches) return [cleaned];

  return matches
    .map((s) => s.trim())
    .filter(Boolean);
}

function lookupWordMeaning(rawWord) {
  if (!rawWord) return null;

  const lower = rawWord
    .toLowerCase()
    .replace(/^[“"'(\[]+|[”"'.,!?;:)\]]+$/g, '');

  if (!lower) return null;

  if (WORD_DICTIONARY[lower]) {
    return WORD_DICTIONARY[lower];
  }

  // Handle common contractions like didn't -> didn, can't -> can
  const withoutApostrophe = lower.replace(/['’]t$/, 'n').replace(/['’].*$/, '');
  if (WORD_DICTIONARY[withoutApostrophe]) {
    return WORD_DICTIONARY[withoutApostrophe];
  }

  // Basic plural / verb stem fallbacks
  const candidates = [
    lower.endsWith('ies') ? `${lower.slice(0, -3)}y` : null,
    lower.endsWith('ves') ? `${lower.slice(0, -3)}f` : null,
    lower.endsWith('ves') ? `${lower.slice(0, -3)}fe` : null,
    lower.endsWith('es') ? lower.slice(0, -2) : null,
    lower.endsWith('s') ? lower.slice(0, -1) : null,
    lower.endsWith('ed') ? lower.slice(0, -2) : null,
    lower.endsWith('ed') ? lower.slice(0, -1) : null,
    lower.endsWith('ing') ? lower.slice(0, -3) : null,
    lower.endsWith('ing') ? `${lower.slice(0, -3)}e` : null,
    lower.endsWith('ly') ? lower.slice(0, -2) : null,
  ].filter(Boolean);

  for (const cand of candidates) {
    if (WORD_DICTIONARY[cand]) {
      return WORD_DICTIONARY[cand];
    }
  }

  return null;
}

function getSentenceMalayalamMeaning(sentence) {
  const trimmed = sentence.trim();
  if (SENTENCE_MEANINGS_ML[trimmed]) {
    return SENTENCE_MEANINGS_ML[trimmed];
  }

  // Normalize smart quotes / extra spaces for fallback matching
  const normalized = trimmed
    .replace(/[“”]/g, '"')
    .replace(/[’]/g, "'")
    .replace(/\s+/g, ' ');

  for (const [key, val] of Object.entries(SENTENCE_MEANINGS_ML)) {
    const normKey = key
      .replace(/[“”]/g, '"')
      .replace(/[’]/g, "'")
      .replace(/\s+/g, ' ');
    if (normKey === normalized) {
      return val;
    }
  }

  return null;
}

function renderTokenizedText(text) {
  const fragment = document.createDocumentFragment();
  const tokens = text.split(/(\s+)/);

  for (const token of tokens) {
    if (!token) continue;
    if (/^\s+$/.test(token)) {
      fragment.appendChild(document.createTextNode(token));
      continue;
    }

    const entry = lookupWordMeaning(token);
    if (entry) {
      const span = document.createElement('span');
      span.className = 'hover-term hover-word';
      span.textContent = token;
      span.dataset.malayalam = entry.malayalam;
      span.dataset.english = entry.english || '';
      span.dataset.tag = entry.tag || '';
      fragment.appendChild(span);
    } else {
      fragment.appendChild(document.createTextNode(token));
    }
  }

  return fragment;
}

function showTooltipForElement(targetEl, clientX, clientY) {
  if (!hoverEnabled || !targetEl) return;

  const ml = targetEl.dataset.malayalam;
  if (!ml) return;

  if (activeTermEl && activeTermEl !== targetEl) {
    activeTermEl.classList.remove('active-term');
  }
  activeTermEl = targetEl;
  activeTermEl.classList.add('active-term');

  const tag = targetEl.dataset.tag ? ` (${targetEl.dataset.tag})` : '';
  const en = targetEl.dataset.english ? `\n${targetEl.dataset.english}` : '';
  TOOLTIP_ML_EL.textContent = `${ml}${tag}${en}`;

  TOOLTIP_EL.classList.add('visible');

  const rect = targetEl.getBoundingClientRect();
  const tooltipRect = TOOLTIP_EL.getBoundingClientRect();
  const pad = 12;

  let left =
    typeof clientX === 'number'
      ? clientX - tooltipRect.width / 2
      : rect.left + rect.width / 2 - tooltipRect.width / 2;

  left = Math.max(pad, Math.min(left, window.innerWidth - tooltipRect.width - pad));

  let top =
    typeof clientY === 'number'
      ? clientY - tooltipRect.height - 14
      : rect.top - tooltipRect.height - 10;

  if (top < pad) {
    top =
      typeof clientY === 'number'
        ? Math.min(window.innerHeight - tooltipRect.height - pad, clientY + 18)
        : Math.min(window.innerHeight - tooltipRect.height - pad, rect.bottom + 10);
  }

  TOOLTIP_EL.style.left = `${Math.round(left)}px`;
  TOOLTIP_EL.style.top = `${Math.round(top)}px`;
}

function hideTooltip() {
  TOOLTIP_EL.classList.remove('visible');
  if (activeTermEl) {
    activeTermEl.classList.remove('active-term');
    activeTermEl = null;
  }
}

function renderTabs() {
  if (!CHAPTER_TABS_EL) return;
  CHAPTER_TABS_EL.innerHTML = '';

  CHAPTERS.forEach((chapter, index) => {
    const isActive = chapter.id === activeChapterId;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(isActive));
    btn.className = isActive
      ? 'text-left rounded-2xl p-4 bg-[#0A2540] text-white border-2 border-[#0A2540] shadow-sm transition cursor-pointer'
      : 'text-left rounded-2xl p-4 bg-white text-black border border-black/20 hover:border-black transition cursor-pointer';

    btn.innerHTML = `
      <p class="text-[11px] uppercase tracking-[0.14em] font-bold ${isActive ? 'text-white/80' : 'text-black/60'}">
        Chapter ${chapter.num || index + 1}
      </p>
      <h2 class="text-sm sm:text-base font-extrabold mt-0.5 leading-snug">
        ${chapter.title}
      </h2>
      <p class="text-xs mt-1 ${isActive ? 'text-white/85' : 'text-black/70'}">
        ${chapter.author || ''}
      </p>
    `;

    btn.addEventListener('click', () => {
      if (activeChapterId !== chapter.id) {
        activeChapterId = chapter.id;
        hideTooltip();
        renderTabs();
        renderActiveChapter();
      }
    });

    CHAPTER_TABS_EL.appendChild(btn);
  });
}

function renderActiveChapter() {
  if (!CHAPTER_CARD_EL) return;
  const chapter = CHAPTERS.find((c) => c.id === activeChapterId) || CHAPTERS[0];
  CHAPTER_CARD_EL.innerHTML = '';

  // Chapter Header
  const headerDiv = document.createElement('div');
  headerDiv.className = 'border-b border-black/15 pb-4 space-y-1';

  const titleEl = document.createElement('h2');
  titleEl.className = 'text-2xl sm:text-3xl font-extrabold tracking-tight text-black title-hoverable inline-block px-1 -mx-1';
  titleEl.textContent = chapter.title;
  if (chapter.titleMeaning) {
    titleEl.dataset.malayalam = chapter.titleMeaning.malayalam;
    titleEl.dataset.english = chapter.titleMeaning.english || '';
    titleEl.dataset.tag = chapter.titleMeaning.tag || 'Title';
  }

  const metaEl = document.createElement('p');
  metaEl.className = 'text-sm font-medium text-black/75';
  metaEl.textContent = chapter.author ? `By ${chapter.author}` : '';

  headerDiv.appendChild(titleEl);
  if (chapter.author) headerDiv.appendChild(metaEl);
  CHAPTER_CARD_EL.appendChild(headerDiv);

  // Paragraphs & Sentence Boxes
  const proseContainer = document.createElement('div');
  proseContainer.className = 'chapter-prose space-y-5';

  (chapter.paragraphs || []).forEach((paragraphChunks) => {
    const fullParaText = (paragraphChunks || [])
      .map((chunk) => (typeof chunk === 'string' ? chunk : chunk.text || ''))
      .join(' ')
      .trim();

    if (!fullParaText) return;

    const paraGroup = document.createElement('div');
    paraGroup.className = 'space-y-3';

    const sentences = splitIntoSentences(fullParaText);
    sentences.forEach((sentence) => {
      const box = document.createElement('div');
      box.className = 'sentence-box';

      const sentTextDiv = document.createElement('div');
      sentTextDiv.appendChild(renderTokenizedText(sentence));
      box.appendChild(sentTextDiv);

      const mlMeaning = getSentenceMalayalamMeaning(sentence);
      if (mlMeaning) {
        const meaningDiv = document.createElement('div');
        meaningDiv.className = 'sentence-meaning';
        meaningDiv.style.display = hoverEnabled ? 'block' : 'none';
        meaningDiv.textContent = mlMeaning;
        box.appendChild(meaningDiv);
      }

      paraGroup.appendChild(box);
    });

    proseContainer.appendChild(paraGroup);
  });

  CHAPTER_CARD_EL.appendChild(proseContainer);

  // Full Malayalam Summary / Translation Section
  if (chapter.fullStoryMeaning) {
    const fullSection = document.createElement('section');
    fullSection.className = 'pt-5 border-t border-black/20 space-y-3';

    const fullHeading = document.createElement('h3');
    fullHeading.className = 'font-malayalam text-lg sm:text-xl font-bold text-black';
    fullHeading.textContent = 'പൂർണ്ണ മലയാള വിവർത്തനം / സംഗ്രഹം';

    const fullBody = document.createElement('div');
    fullBody.className = 'font-malayalam text-base leading-loose text-black space-y-3 bg-black/[0.02] p-4 sm:p-5 rounded-xl border border-black/15';

    chapter.fullStoryMeaning.split(/\n\s*\n/).forEach((para) => {
      const p = document.createElement('p');
      p.textContent = para.trim();
      fullBody.appendChild(p);
    });

    fullSection.appendChild(fullHeading);
    fullSection.appendChild(fullBody);
    CHAPTER_CARD_EL.appendChild(fullSection);
  }
}

function updateHoverModeUI() {
  document.body.classList.toggle('hover-mode-on', hoverEnabled);

  if (HOVER_TOGGLE_BTN) {
    HOVER_TOGGLE_BTN.setAttribute('aria-pressed', String(hoverEnabled));
  }
  if (HOVER_TOGGLE_DOT) {
    HOVER_TOGGLE_DOT.className = hoverEnabled
      ? 'w-2.5 h-2.5 rounded-full bg-emerald-400'
      : 'w-2.5 h-2.5 rounded-full bg-white/40';
  }
  if (HOVER_TOGGLE_TEXT) {
    HOVER_TOGGLE_TEXT.textContent = hoverEnabled
      ? 'അർത്ഥം കാണിക്കുക • Meaning: ON'
      : 'അർത്ഥം മറയ്ക്കുക • Meaning: OFF';
  }

  document.querySelectorAll('.sentence-meaning').forEach((el) => {
    el.style.display = hoverEnabled ? 'block' : 'none';
  });

  if (!hoverEnabled) {
    hideTooltip();
  }
}

function bindGlobalEvents() {
  if (HOVER_TOGGLE_BTN) {
    HOVER_TOGGLE_BTN.addEventListener('click', () => {
      hoverEnabled = !hoverEnabled;
      updateHoverModeUI();
    });
  }

  document.addEventListener('mouseover', (e) => {
    if (!hoverEnabled) return;
    const term = e.target.closest('.hover-term, .title-hoverable');
    if (term && term.dataset.malayalam) {
      showTooltipForElement(term, e.clientX, e.clientY);
    }
  });

  document.addEventListener('mousemove', (e) => {
    if (!hoverEnabled || !TOOLTIP_EL.classList.contains('visible')) return;
    const term = e.target.closest('.hover-term, .title-hoverable');
    if (term && term.dataset.malayalam) {
      showTooltipForElement(term, e.clientX, e.clientY);
    } else {
      hideTooltip();
    }
  });

  document.addEventListener('click', (e) => {
    const term = e.target.closest('.hover-term, .title-hoverable');
    if (term && term.dataset.malayalam) {
      if (!hoverEnabled) {
        hoverEnabled = true;
        updateHoverModeUI();
      }
      showTooltipForElement(term, e.clientX, e.clientY);
      return;
    }
    hideTooltip();
  });

  window.addEventListener('scroll', hideTooltip, { passive: true });
  window.addEventListener('resize', hideTooltip, { passive: true });
}

document.addEventListener('DOMContentLoaded', () => {
  renderTabs();
  renderActiveChapter();
  updateHoverModeUI();
  bindGlobalEvents();
});