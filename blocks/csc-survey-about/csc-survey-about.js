/**
 * blocks/csc-survey-about/csc-survey-about.js
 *
 * Authored table — rows × 4 cols: [type | label | options/placeholder | note]
 * Optional single-cell first row = card title override.
 *
 * | select | Agency     | 72andSunny|Assembly|Colle McVoy|…|Other |                                           |
 * | select | Department | Account Management|Brand|…|Other         |                                           |
 * | email  | Work email | you@agency.com                           | Only used if we want to follow up… |
 */

export default function decorate(block) {
  const rows = [...block.children];
  let fieldRows = rows;
  let cardTitle = 'Last few details — so we can follow up';

  if (rows[0]?.children.length === 1) {
    cardTitle = rows[0].firstElementChild.textContent.trim();
    fieldRows = rows.slice(1);
  }

  const fieldDefs = fieldRows.map((row, i) => {
    const cells = [...row.children].map((c) => c.textContent.trim());
    return {
      type:    cells[0] || 'text',
      label:   cells[1] || `Field ${i + 1}`,
      options: cells[2] || '',
      note:    cells[3] || '',
    };
  });

  block.innerHTML = '';

  /* Chapter label */
  block.insertAdjacentHTML('beforeend', `
    <div class="chapter-label"><div class="ch-num">5</div> About you</div>
  `);

  const card = document.createElement('div');
  card.className = 'sw-card';
  card.innerHTML = `
    <div class="sw-card-title">
      <i class="ti ti-user" style="color:var(--sw-teal);font-size:15px" aria-hidden="true"></i>
      ${cardTitle}
    </div>
  `;

  const fieldEls = [];

  fieldDefs.forEach((def, i) => {
    const rowEl = document.createElement('div');
    rowEl.className = 'csa-row';
    const id = `csa-field-${i}`;

    const lbl = document.createElement('label');
    lbl.htmlFor = id;
    lbl.innerHTML = `${def.label} <span class="csa-req" aria-label="required">*</span>`;
    rowEl.appendChild(lbl);

    let el;
    if (def.type === 'select') {
      el = document.createElement('select');
      el.id = id;
      el.required = true;
      const ph = document.createElement('option');
      ph.value = '';
      ph.disabled = true;
      ph.selected = true;
      ph.textContent = `Select your ${def.label.toLowerCase()}…`;
      el.appendChild(ph);
      def.options.split('|').map((o) => o.trim()).filter(Boolean).forEach((opt) => {
        const option = document.createElement('option');
        option.value = opt;
        option.textContent = opt;
        el.appendChild(option);
      });
    } else {
      el = document.createElement('input');
      el.type = def.type === 'email' ? 'email' : 'text';
      el.id = id;
      el.required = true;
      el.placeholder = def.options || (def.type === 'email' ? 'you@agency.com' : '');
      if (def.type === 'email') el.autocomplete = 'email';
    }
    rowEl.appendChild(el);

    const errEl = document.createElement('span');
    errEl.className = 'error-msg';
    errEl.id = `err-${id}`;
    errEl.textContent = def.type === 'email'
      ? 'Please enter a valid work email address.'
      : `Please select your ${def.label.toLowerCase()}.`;
    rowEl.appendChild(errEl);

    if (def.note) {
      const note = document.createElement('div');
      note.className = 'csa-note';
      note.textContent = def.note;
      rowEl.appendChild(note);
    }

    card.appendChild(rowEl);
    fieldEls.push({ def, el, errEl });

    el.addEventListener('blur', () => validateField({ def, el, errEl }));
    el.addEventListener('change', () => {
      if (el.value) { el.classList.remove('field-error'); errEl.classList.remove('visible'); }
    });
  });

  const reqNote = document.createElement('div');
  reqNote.className = 'csa-req-note';
  reqNote.innerHTML = '<span>*</span> Required fields';
  card.appendChild(reqNote);

  block.appendChild(card);

  /* ── Validation ── */
  function validateField({ def, el: fieldEl, errEl }) {
    fieldEl.classList.remove('field-error');
    errEl.classList.remove('visible');
    if (def.type === 'email') {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fieldEl.value.trim());
      if (!ok && fieldEl.value.trim()) {
        fieldEl.classList.add('field-error');
        errEl.classList.add('visible');
        return false;
      }
    } else if (!fieldEl.value) {
      fieldEl.classList.add('field-error');
      errEl.classList.add('visible');
      return false;
    }
    return true;
  }

  function validateAll() {
    let valid = true;
    fieldEls.forEach((f) => { if (!validateField(f)) valid = false; });
    if (!valid) {
      const firstErr = block.querySelector('.field-error');
      if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return valid;
  }

  /* Listen for validation event from scripts.js */
  block.addEventListener('sw:validate', (e) => {
    if (!validateAll()) e.preventDefault();
  });

  /* ── Data collector ── */
  const DATA_KEYS = ['agency', 'department', 'email'];
  window.SWsurvey?.register('csc-survey-about', () => {
    const data = {};
    fieldEls.forEach((f, i) => {
      const key = DATA_KEYS[i] || `about_${i}`;
      data[key] = typeof f.el.value === 'string' ? f.el.value.trim() : f.el.value;
    });
    return data;
  });
}
