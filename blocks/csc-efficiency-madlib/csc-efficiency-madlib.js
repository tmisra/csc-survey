/**
 * blocks/csc-efficiency-madlib/csc-efficiency-madlib.js
 *
 * Authored table — rows × 2 cols:
 * Col 1: sentence with {0}, {1}, {2} blank tokens
 * Col 2: pipe-separated placeholder list matching token indices
 *
 * | Using {0}, I save about {1} per week on {2}. | a tool | ~2 hrs | what task? |
 * | Without AI, we'd need {0} to handle {1}.     | e.g. a freelancer | what kind of work? |
 * | Our team produces roughly {0} more {1} per month than a year ago. | X | assets / concepts |
 */

export default function decorate(block) {
  const rows = [...block.children];

  const sentences = rows.map((row) => {
    const cells = [...row.children].map((c) => c.textContent.trim());
    return {
      template:     cells[0] || '',
      placeholders: (cells[1] || '').split('|').map((s) => s.trim()),
    };
  });

  block.innerHTML = '';

  /* Chapter label */
  block.insertAdjacentHTML('beforeend', `
    <div class="chapter-label"><div class="ch-num">3</div> Efficiency — the numbers behind it</div>
    <div class="q-label">Complete the sentence — or as many lines as apply.</div>
    <div class="q-sub">Rough estimates are totally fine. A direction is more useful than silence.</div>
  `);

  const box = document.createElement('div');
  box.className = 'cem-box';

  const fieldIds = [];

  sentences.forEach((sent, si) => {
    let html = sent.template;
    const matches = [...html.matchAll(/\{(\d+)\}/g)];
    matches.forEach((m) => {
      const ph = sent.placeholders[Number(m[1])] || 'fill in';
      const fid = `cem-${si}-${m[1]}`;
      fieldIds.push(fid);
      const minWidth = Math.max(ph.length * 8 + 20, 80);
      html = html.replace(
        m[0],
        `<input class="cem-fill" id="${fid}" type="text" placeholder="${ph}"
          style="min-width:${minWidth}px" autocomplete="off">`,
      );
    });

    if (si > 0) box.appendChild(document.createElement('br'));
    const span = document.createElement('span');
    span.innerHTML = html;
    box.appendChild(span);
  });

  block.appendChild(box);

  /* Formspree field mapping */
  const DATA_KEYS = [
    'efficiency_tool', 'efficiency_saves', 'efficiency_task',
    'efficiency_without_ai', 'efficiency_handles',
    'efficiency_more_volume', 'efficiency_asset_type',
  ];

  window.SWsurvey?.register('csc-efficiency-madlib', () => {
    const data = {};
    fieldIds.forEach((fid, i) => {
      const key = DATA_KEYS[i] || `efficiency_${i}`;
      data[key] = document.getElementById(fid)?.value || '';
    });
    return data;
  });
}
