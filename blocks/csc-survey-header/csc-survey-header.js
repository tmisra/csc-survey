/**
 * blocks/csc-survey-header/csc-survey-header.js
 *
 * da-block-collection DOM convention:
 *   block > div (row) > div (cell)
 *
 * Authored table (DA / Google Docs / Word):
 * ┌─────────────────────────────────────────────────────────────┐
 * │ csc-survey-header                                           │
 * ├─────────────────────────────────────────────────────────────┤
 * │ Stagwell · Content Supply Chain · Value Discovery           │  ← row 0: logo label
 * ├─────────────────────────────────────────────────────────────┤
 * │ Brief us back.                                              │  ← row 1: H1
 * ├─────────────────────────────────────────────────────────────┤
 * │ You spend your days telling clients…                        │  ← row 2: subtitle
 * └─────────────────────────────────────────────────────────────┘
 *
 * @param {HTMLElement} block
 */
export default function decorate(block) {
  const rows = [...block.children];
  const label = rows[0]?.firstElementChild?.textContent.trim() ?? '';
  const title = rows[1]?.firstElementChild?.textContent.trim() ?? '';
  const sub   = rows[2]?.firstElementChild?.textContent.trim() ?? '';

  block.innerHTML = '';

  /* Header band */
  const header = document.createElement('div');
  header.className = 'csh-header';
  header.innerHTML = `
    <div class="csh-logo">
      <div class="csh-bars" aria-hidden="true">
        <div class="csh-bar csh-bar-1"></div>
        <div class="csh-bar csh-bar-2"></div>
        <div class="csh-bar csh-bar-3"></div>
      </div>
      <span class="csh-label">${label}</span>
    </div>
    <h1>${title}</h1>
    <p>${sub}</p>
  `;

  /* Progress strip */
  const progress = document.createElement('div');
  progress.className = 'csh-progress';
  progress.innerHTML = `
    <div class="csh-prog-meta">
      <span class="prog-label" id="prog-label">Section 1 of 5 · About 7 min left</span>
      <span class="prog-pct"   id="prog-pct">10%</span>
    </div>
    <div class="csh-prog-track">
      <div class="prog-fill" id="prog-fill" style="width:10%"></div>
    </div>
  `;

  block.appendChild(header);
  block.appendChild(progress);
}
