/**
 * blocks/csc-emoji-rating/csc-emoji-rating.js
 *
 * Authored table — rows × 3 cols: [value | emoji | label]
 * Optional single-cell first row = question label override.
 *
 * | 1 | 🧱 | Stuck              |
 * | 2 | 🐢 | Slow going         |
 * | 3 | 🔧 | Works, needs tuning|
 * | 4 | ⚡ | Gaining momentum   |
 * | 5 | 🚀 | Firing             |
 */

export default function decorate(block) {
  const rows = [...block.children];
  let optionRows = rows;
  let qLabel = 'And overall — how is the current stack feeling for your team?';
  let qSub = "Now that you've thought it all through, pick the one that's closest to true.";

  if (rows[0]?.children.length === 1) {
    qLabel = rows[0].firstElementChild.textContent.trim();
    optionRows = rows.slice(1);
  }

  const options = optionRows.map((row) => {
    const cells = [...row.children].map((c) => c.textContent.trim());
    return { val: cells[0], emoji: cells[1], label: cells[2] };
  });

  block.innerHTML = '';

  block.insertAdjacentHTML('beforeend', `
    <div class="q-label">${qLabel}</div>
    <div class="q-sub">${qSub}</div>
  `);

  const scale = document.createElement('div');
  scale.className = 'cer-scale';
  scale.setAttribute('role', 'radiogroup');
  scale.setAttribute('aria-label', 'Stack temperature rating');

  options.forEach((opt) => {
    const btn = document.createElement('div');
    btn.className = 'cer-opt';
    btn.tabIndex = 0;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.dataset.val = opt.val;
    btn.innerHTML = `
      <span class="cer-emoji" aria-hidden="true">${opt.emoji}</span>
      <span class="cer-label">${opt.label}</span>
    `;
    btn.addEventListener('click', () => selectOption(btn));
    btn.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); selectOption(btn); }
    });
    scale.appendChild(btn);
  });

  block.appendChild(scale);

  function selectOption(chosen) {
    scale.querySelectorAll('.cer-opt').forEach((o) => {
      o.classList.remove('selected');
      o.setAttribute('aria-checked', 'false');
    });
    chosen.classList.add('selected');
    chosen.setAttribute('aria-checked', 'true');
    window.SWsurvey?.updateProgress(7);
  }

  const LABELS = { 1: 'Stuck', 2: 'Slow going', 3: 'Works, needs tuning', 4: 'Gaining momentum', 5: 'Firing' };

  window.SWsurvey?.register('csc-emoji-rating', () => {
    const sel = scale.querySelector('.cer-opt.selected');
    return {
      stack_temperature: sel
        ? `${LABELS[sel.dataset.val] || sel.dataset.val} (${sel.dataset.val}/5)`
        : '',
    };
  });
}
