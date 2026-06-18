/**
 * blocks/csc-survey-footer/csc-survey-footer.js
 *
 * Authored table — 2 rows:
 * Row 0, col 0: privacy note text
 * Row 1: col 0 = thank-you emoji | col 1 = title | col 2 = body | col 3 = teal-highlighted phrase
 */

export default function decorate(block) {
  const rows = [...block.children];

  const privacyNote = rows[0]?.firstElementChild?.textContent.trim()
    || 'Your answers go to the CSC program team only — not your client, not your management chain.';

  const tyRow = rows[1];
  const tyCells = tyRow ? [...tyRow.children].map((c) => c.textContent.trim()) : [];
  const tyIcon  = tyCells[0] || '🎉';
  const tyTitle = tyCells[1] || 'Brief received. Thank you.';
  const tyBody  = tyCells[2] || 'Your input shapes what we build next.';
  const tyTeal  = tyCells[3] || '';

  block.innerHTML = '';

  /* ── Footer bar ── */
  const footer = document.createElement('div');
  footer.className = 'csf-bar';
  footer.innerHTML = `
    <div>
      <div class="csf-note">${privacyNote}</div>
      <div class="csf-error" id="sw-submit-error"></div>
    </div>
    <button type="submit" class="csf-submit" id="sw-submit-btn">
      Submit brief
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="5" y1="12" x2="19" y2="12"/>
        <polyline points="12 5 19 12 12 19"/>
      </svg>
    </button>
  `;
  block.appendChild(footer);

  /* ── Thank-you screen ── */
  const thanks = document.createElement('div');
  thanks.className = 'csf-thankyou';
  thanks.id = 'sw-thankyou';
  const bodyWithTeal = tyTeal
    ? tyBody.replace(tyTeal, `<span class="csf-teal">${tyTeal}</span>`)
    : tyBody;
  thanks.innerHTML = `
    <div class="csf-ty-icon">${tyIcon}</div>
    <div class="csf-ty-title">${tyTitle}</div>
    <p class="csf-ty-body">${bodyWithTeal}</p>
  `;
  block.appendChild(thanks);
}
