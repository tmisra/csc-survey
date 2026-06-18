/**
 * blocks/csc-win-selector/csc-win-selector.js
 *
 * da-block-collection DOM convention: block > div (row) > div (cell)
 *
 * Authored table — 8 content rows × 8 columns:
 * | id | icon | title | subtitle | ph-tool | ph-task | ph-saved | ph-before |
 *
 * Example:
 * | faster | ti-rocket | We're moving faster | Things that used to take days… |
 *   e.g. Firefly, Workfront | e.g. resizing assets | e.g. a full day |
 *   e.g. briefed it out to a freelancer |
 */

const MAX_SELECTIONS = 3;

export default function decorate(block) {
  /* ── Parse authored rows ── */
  const cardDefs = [...block.children].map((row) => {
    const cells = [...row.children].map((c) => c.textContent.trim());
    return {
      id:       cells[0] || '',
      icon:     cells[1] || 'ti-check',
      title:    cells[2] || '',
      sub:      cells[3] || '',
      phTool:   cells[4] || 'tool name',
      phTask:   cells[5] || 'what task?',
      phSave:   cells[6] || 'time / effort',
      phBefore: cells[7] || 'what did you do instead?',
    };
  }).filter((c) => c.id);

  /* Lookup map */
  const defs = Object.fromEntries(cardDefs.map((d) => [d.id, d]));

  block.innerHTML = '';

  /* ── Chapter header ── */
  block.insertAdjacentHTML('beforeend', `
    <div class="chapter-label"><div class="ch-num">1</div> What's going well</div>
    <div class="q-label">Check anything that feels true for your team right now.</div>
    <div class="q-sub">Pick your top 3. Gut check only — don't overthink it.</div>
  `);

  /* ── Card grid ── */
  const grid = document.createElement('div');
  grid.className = 'cws-grid';
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', 'Select up to 3 wins');

  cardDefs.forEach((def) => {
    const card = document.createElement('div');
    card.className = 'cws-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'checkbox');
    card.setAttribute('aria-checked', 'false');
    card.dataset.id = def.id;
    card.innerHTML = `
      <div class="cws-badge" aria-hidden="true"></div>
      <i class="ti ${def.icon} cws-icon" aria-hidden="true"></i>
      <div class="cws-title">${def.title}</div>
      <div class="cws-sub">${def.sub}</div>
    `;
    grid.appendChild(card);
  });

  block.appendChild(grid);

  /* ── Selection counter ── */
  const selCount = document.createElement('div');
  selCount.className = 'cws-count';
  selCount.setAttribute('aria-live', 'polite');
  block.appendChild(selCount);

  /* ── Story builder (slide-in) ── */
  const storySection = document.createElement('div');
  storySection.className = 'slide-in cws-story';
  storySection.innerHTML = `
    <div class="cws-story-box">
      <p class="cws-sb-intro">Tell us one story from that list — whichever feels most concrete.</p>
      <div class="cws-sb-tabs"></div>
      <div class="cws-story-form">
        <div class="cws-story-row">
          <span class="cws-sr-label">When we used</span>
          <input class="cws-story-input" type="text" id="sf-tool" style="max-width:150px" autocomplete="off">
          <span class="cws-sr-label">to</span>
          <input class="cws-story-input" type="text" id="sf-task" style="flex:1;min-width:120px" autocomplete="off">
        </div>
        <div class="cws-story-row">
          <span class="cws-sr-label">it saved us roughly</span>
          <input class="cws-story-input" type="text" id="sf-saved" style="flex:1" autocomplete="off">
        </div>
        <div class="cws-story-row">
          <span class="cws-sr-label">— and before, we used to</span>
          <input class="cws-story-input" type="text" id="sf-before" style="flex:1" autocomplete="off">
        </div>
      </div>
      <div class="cws-story-escape">
        <p>Or just tell us in your own words —</p>
        <textarea class="field-textarea" id="sf-freeform" rows="2"
          placeholder="e.g. We turned around 40 size variants in an afternoon. That used to take two days and a freelancer…"></textarea>
      </div>
    </div>
  `;
  block.appendChild(storySection);

  /* ── State ── */
  const selected = [];
  let activeTab = null;
  const storyData = {};

  /* ── Helpers ── */
  function updateCount() {
    const rem = MAX_SELECTIONS - selected.length;
    if (!selected.length) { selCount.innerHTML = ''; return; }
    selCount.innerHTML = selected.length < MAX_SELECTIONS
      ? `<strong>${selected.length}</strong> of 3 selected — pick ${rem === 1 ? '1 more' : `up to ${rem} more`}`
      : '<strong>3 of 3</strong> selected — looking good';
  }

  function updateBadges() {
    grid.querySelectorAll('.cws-card').forEach((card) => {
      const badge = card.querySelector('.cws-badge');
      const ord = selected.indexOf(card.dataset.id);
      badge.textContent = ord >= 0 ? ord + 1 : '';
      badge.style.display = ord >= 0 ? 'flex' : 'none';
      card.setAttribute('aria-checked', card.classList.contains('selected') ? 'true' : 'false');
    });
  }

  function saveActiveFields() {
    if (!activeTab) return;
    storyData[activeTab] = {
      tool:   document.getElementById('sf-tool')?.value || '',
      task:   document.getElementById('sf-task')?.value || '',
      saved:  document.getElementById('sf-saved')?.value || '',
      before: document.getElementById('sf-before')?.value || '',
      free:   document.getElementById('sf-freeform')?.value || '',
    };
  }

  function loadTab(id) {
    saveActiveFields();
    activeTab = id;
    const def = defs[id];
    const s = storyData[id] || {};
    const toolEl   = document.getElementById('sf-tool');
    const taskEl   = document.getElementById('sf-task');
    const savedEl  = document.getElementById('sf-saved');
    const beforeEl = document.getElementById('sf-before');
    const freeEl   = document.getElementById('sf-freeform');
    if (toolEl)   { toolEl.placeholder = def.phTool; toolEl.value = s.tool || ''; }
    if (taskEl)   { taskEl.placeholder = def.phTask; taskEl.value = s.task || ''; }
    if (savedEl)  { savedEl.placeholder = def.phSave; savedEl.value = s.saved || ''; }
    if (beforeEl) { beforeEl.placeholder = def.phBefore; beforeEl.value = s.before || ''; }
    if (freeEl)   { freeEl.value = s.free || ''; }
    storySection.querySelectorAll('.cws-sb-tab')
      .forEach((tab) => tab.classList.toggle('active', tab.dataset.id === id));
  }

  function renderStory() {
    const tabsEl = storySection.querySelector('.cws-sb-tabs');
    const intro  = storySection.querySelector('.cws-sb-intro');
    if (!selected.length) {
      storySection.classList.remove('open');
      activeTab = null;
      return;
    }
    storySection.classList.add('open');
    const names = selected.map((id) => defs[id].title);
    intro.innerHTML = selected.length === 1
      ? `Tell us one story about <strong>${names[0]}</strong>.`
      : selected.length === 2
        ? `Pick whichever feels most concrete — <strong>${names[0]}</strong> or <strong>${names[1]}</strong>.`
        : 'Pick the story that feels most concrete — use the tabs to switch.';

    tabsEl.innerHTML = '';
    selected.forEach((id) => {
      const def = defs[id];
      const tab = document.createElement('button');
      tab.className = `cws-sb-tab${id === activeTab ? ' active' : ''}`;
      tab.dataset.id = id;
      tab.type = 'button';
      tab.innerHTML = `<i class="ti ${def.icon}" aria-hidden="true"></i>${def.title}`;
      tab.addEventListener('click', () => loadTab(id));
      tabsEl.appendChild(tab);
    });
    if (!activeTab || !selected.includes(activeTab)) loadTab(selected[0]);
  }

  function toggleCard(card) {
    const { id } = card.dataset;
    const idx = selected.indexOf(id);
    if (idx >= 0) {
      selected.splice(idx, 1);
      delete storyData[id];
      if (activeTab === id) activeTab = null;
      card.classList.remove('selected');
    } else {
      if (selected.length >= MAX_SELECTIONS) return;
      selected.push(id);
      card.classList.add('selected');
    }
    grid.querySelectorAll('.cws-card').forEach((x) => {
      if (!x.classList.contains('selected')) {
        x.classList.toggle('dimmed', selected.length >= MAX_SELECTIONS);
      }
    });
    updateBadges();
    updateCount();
    renderStory();
    window.SWsurvey?.updateProgress(Math.min(selected.length * 2, 6));
  }

  /* ── Event listeners ── */
  grid.querySelectorAll('.cws-card').forEach((card) => {
    card.addEventListener('click', () => toggleCard(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggleCard(card); }
    });
  });

  /* ── Register data collector ── */
  window.SWsurvey?.register('csc-win-selector', () => {
    saveActiveFields();
    const stories = selected.map((id) => {
      const s = storyData[id] || {};
      const parts = [];
      if (s.tool)   parts.push(`Tool: ${s.tool}`);
      if (s.task)   parts.push(`Task: ${s.task}`);
      if (s.saved)  parts.push(`Saved: ${s.saved}`);
      if (s.before) parts.push(`Before: ${s.before}`);
      if (s.free)   parts.push(`Free text: ${s.free}`);
      return defs[id].title + (parts.length ? ` — ${parts.join(' | ')}` : '');
    });
    return {
      wins_selected: selected.map((id) => defs[id].title).join(', '),
      story: stories.join('\n\n'),
    };
  });
}
