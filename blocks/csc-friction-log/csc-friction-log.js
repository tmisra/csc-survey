/**
 * blocks/csc-friction-log/csc-friction-log.js
 *
 * Authored table — rows × 2 cols:
 * Col 1: question label (br-delimited sub-label optional)
 * Col 2: textarea placeholder
 *
 * Row 0 gets the amber friction-box treatment (main friction).
 * Row 1 gets the plain field-textarea treatment (90-day fix).
 */

export default function decorate(block) {
  const rows = [...block.children];

  const fields = rows.map((row, i) => {
    const cells = [...row.children];
    /* Split label/sub on <br> */
    const rawHTML = cells[0]?.innerHTML || '';
    const parts = rawHTML.split(/<br\s*\/?>/i);
    return {
      id:          `cfl-${i}`,
      label:       parts[0]?.replace(/<[^>]+>/g, '').trim() || '',
      sub:         parts[1]?.replace(/<[^>]+>/g, '').trim() || '',
      placeholder: cells[1]?.textContent.trim() || '',
      isMain:      i === 0,
    };
  });

  block.innerHTML = '';

  /* Chapter label */
  block.insertAdjacentHTML('beforeend', `
    <div class="chapter-label"><div class="ch-num">4</div> Friction points</div>
  `);

  fields.forEach((f) => {
    const wrap = document.createElement('div');
    wrap.className = 'cfl-field';

    const ql = document.createElement('div');
    ql.className = 'q-label';
    ql.textContent = f.label;
    wrap.appendChild(ql);

    if (f.sub) {
      const qs = document.createElement('div');
      qs.className = 'q-sub';
      qs.textContent = f.sub;
      wrap.appendChild(qs);
    }

    if (f.isMain) {
      const fbox = document.createElement('div');
      fbox.className = 'cfl-friction-box';
      fbox.innerHTML = `
        <div class="cfl-friction-title">
          <i class="ti ti-alert-triangle" aria-hidden="true"></i>
          Where we lose time or momentum
        </div>
        <textarea id="${f.id}" rows="5" placeholder="${f.placeholder}"></textarea>
      `;
      wrap.appendChild(fbox);
    } else {
      const ta = document.createElement('textarea');
      ta.className = 'field-textarea';
      ta.id = f.id;
      ta.rows = 2;
      ta.placeholder = f.placeholder;
      wrap.appendChild(ta);
    }

    block.appendChild(wrap);
  });

  const DATA_KEYS = ['friction_main', 'friction_90days'];

  window.SWsurvey?.register('csc-friction-log', () => {
    const data = {};
    fields.forEach((f, i) => {
      const key = DATA_KEYS[i] || `friction_${i}`;
      data[key] = document.getElementById(f.id)?.value || '';
    });
    return data;
  });
}
