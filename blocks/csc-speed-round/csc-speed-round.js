/**
 * blocks/csc-speed-round/csc-speed-round.js
 *
 * Authored table — rows × 2 cols: [question label | placeholder]
 * Optional single-cell first row = card title override.
 */

export default function decorate(block) {
  const rows = [...block.children];
  let cardTitle = 'One line each — gut answers only';
  let questionRows = rows;

  if (rows[0]?.children.length === 1) {
    cardTitle = rows[0].firstElementChild.textContent.trim();
    questionRows = rows.slice(1);
  }

  const questions = questionRows.map((row, i) => {
    const cells = [...row.children].map((c) => c.textContent.trim());
    return { id: `csr-q-${i}`, label: cells[0] || '', placeholder: cells[1] || '' };
  });

  block.innerHTML = '';

  /* Chapter label */
  block.insertAdjacentHTML('beforeend', `
    <div class="chapter-label"><div class="ch-num">2</div> Speed round</div>
  `);

  /* Card */
  const card = document.createElement('div');
  card.className = 'sw-card';
  card.innerHTML = `
    <div class="sw-card-title">
      <i class="ti ti-bolt" style="color:var(--sw-teal);font-size:15px" aria-hidden="true"></i>
      ${cardTitle}
    </div>
  `;

  questions.forEach((q) => {
    const row = document.createElement('div');
    row.className = 'csr-row';
    const label = document.createElement('label');
    label.htmlFor = q.id;
    label.textContent = q.label;
    const input = document.createElement('input');
    input.type = 'text';
    input.id = q.id;
    input.placeholder = q.placeholder;
    input.autocomplete = 'off';
    row.appendChild(label);
    row.appendChild(input);
    card.appendChild(row);
  });

  block.appendChild(card);

  /* Data keys map — preserves Formspree field names from original */
  const DATA_KEYS = [
    'speed_best_ai',
    'speed_wish_more',
    'speed_least_useful',
    'speed_use_most',
    'speed_leadership',
  ];

  window.SWsurvey?.register('csc-speed-round', () => {
    const data = {};
    questions.forEach((q, i) => {
      const key = DATA_KEYS[i] || `speed_q${i}`;
      data[key] = document.getElementById(q.id)?.value || '';
    });
    return data;
  });
}
