/**
 * scripts/scripts.js
 * Stagwell CSC Survey — built on aemsites/da-block-collection
 *
 * Follows the da-block-collection / aem-boilerplate pattern exactly:
 *  - Import utilities from aem.js
 *  - buildAutoBlocks()   — wrap the survey sections in the card shell
 *  - decorateMain()      — call standard aem.js decorators
 *  - loadPage()          — eager / lazy / delayed phases
 *
 * Also exposes window.SWsurvey — a lightweight cross-block bus for:
 *   register(key, fn) — blocks register their data collectors
 *   collectAll()      — aggregates all data at submit time
 *   updateProgress(n) — advances the progress bar
 *   validate()        — fires validation on survey-about block
 *   submit()          — POST to Formspree
 */

import {
  buildBlock,
  loadHeader,
  loadFooter,
  decorateButtons,
  decorateIcons,
  decorateSections,
  decorateBlocks,
  decorateTemplateAndTheme,
  waitForFirstImage,
  loadSection,
  loadSections,
  loadCSS,
  getMetadata,
  toClassName,
} from './aem.js';

const FORMSPREE = 'https://formspree.io/f/xrevypor';

/* ── Shared survey bus ── */
window.SWsurvey = (() => {
  const collectors = {};
  const STEPS = [10, 20, 32, 44, 55, 65, 75, 86, 95];

  function register(key, fn) {
    collectors[key] = fn;
  }

  function collectAll() {
    const data = {};
    Object.values(collectors).forEach((fn) => {
      try { Object.assign(data, fn()); } catch (e) { /* block not ready */ }
    });
    return data;
  }

  function updateProgress(stepIndex) {
    const idx = Math.min(Math.max(stepIndex, 0), STEPS.length - 1);
    const pct = STEPS[idx];
    const fill = document.querySelector('.prog-fill');
    const pctEl = document.querySelector('.prog-pct');
    const lblEl = document.querySelector('.prog-label');
    if (fill) fill.style.width = `${pct}%`;
    if (pctEl) pctEl.textContent = `${pct}%`;
    const mins = [7, 6, 5, 5, 4, 3, 2, 2, 1][idx];
    const sec = Math.min(Math.ceil(idx / 2) + 1, 5);
    if (lblEl) lblEl.textContent = `Section ${sec} of 5 · About ${mins} min left`;
  }

  function validate() {
    // Dispatch cancellable event to the survey-about block
    const aboutBlock = document.querySelector('.csc-survey-about');
    if (!aboutBlock) return true;
    const ev = new CustomEvent('sw:validate', { bubbles: false, cancelable: true });
    const notCancelled = aboutBlock.dispatchEvent(ev);
    return notCancelled;
  }

  async function submit() {
    const btn = document.getElementById('sw-submit-btn');
    const errEl = document.getElementById('sw-submit-error');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
    if (errEl) errEl.classList.remove('visible');

    try {
      const res = await fetch(FORMSPREE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(collectAll()),
      });

      if (res.ok) {
        const formBody = document.getElementById('sw-form-body');
        const footer = document.querySelector('.csc-survey-footer');
        const thanks = document.getElementById('sw-thankyou');
        if (formBody) formBody.style.display = 'none';
        if (footer) footer.style.display = 'none';
        if (thanks) thanks.classList.add('visible');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const data = await res.json();
        throw new Error(data.error || `Server error ${res.status}`);
      }
    } catch (err) {
      if (errEl) {
        errEl.textContent = `Something went wrong — please try again. (${err.message})`;
        errEl.classList.add('visible');
      }
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `Submit brief <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12"/>
          <polyline points="12 5 19 12 12 19"/></svg>`;
      }
    }
  }

  return {
    register, collectAll, updateProgress, validate, submit,
  };
})();

/**
 * buildAutoBlocks — da-block-collection convention.
 * For the survey template, we:
 *   1. Inject the review ribbon (if review-mode metadata = true)
 *   2. Wrap the form and all inner sections in a survey-wrapper div
 *   3. Wire the form submit to SWsurvey.submit
 */
function buildAutoBlocks(main) {
  try {
    // Review ribbon
    const reviewMode = getMetadata('review-mode');
    if (reviewMode === 'true') {
      const ribbon = document.createElement('div');
      ribbon.className = 'review-ribbon';
      ribbon.innerHTML = `<span aria-hidden="true">✏️</span>
        <span><strong>Final feedback round</strong> — Please review and share any last
        comments before this is built in Adobe Learning Manager. Not for distribution
        to agencies yet.</span>`;
      main.before(ribbon);
    }

    // Only run on survey-template pages
    const template = toClassName(getMetadata('template'));
    if (template !== 'csc-survey') return;

    // Wrap everything in the survey card
    const wrapper = document.createElement('div');
    wrapper.className = 'survey-wrapper';

    const form = document.createElement('form');
    form.id = 'survey-form';
    form.noValidate = true;

    const body = document.createElement('div');
    body.className = 'survey-body';
    body.id = 'sw-form-body';

    const sections = [...main.children];
    // First section = header block (outside form)
    const headerSection = sections.shift();
    // Last section = footer block (inside form, outside body)
    const footerSection = sections.pop();

    sections.forEach((sec, i) => {
      if (i > 0) {
        const divider = document.createElement('div');
        divider.className = 'sw-divider';
        body.appendChild(divider);
      }
      body.appendChild(sec);
    });

    form.appendChild(body);
    if (footerSection) form.appendChild(footerSection);

    wrapper.appendChild(headerSection || document.createElement('div'));
    wrapper.appendChild(form);

    main.appendChild(wrapper);

    // Wire form submit
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!window.SWsurvey.validate()) return;
      await window.SWsurvey.submit();
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error in buildAutoBlocks', error);
  }
}

/**
 * Decorates the main element.
 * Follows da-block-collection pattern exactly.
 */
function decorateMain(main) {
  decorateButtons(main);
  decorateIcons(main);
  buildAutoBlocks(main);
  decorateSections(main);
  decorateBlocks(main);
}

/**
 * Loads everything needed to make LCP as fast as possible.
 */
async function loadEager(doc) {
  document.documentElement.lang = 'en';
  decorateTemplateAndTheme();
  const main = doc.querySelector('main');
  if (main) {
    decorateMain(main);
    document.body.classList.add('appear');
    await loadSection(main.querySelector('.section'), waitForFirstImage);
  }
}

/**
 * Loads everything that doesn't need to be eagerly loaded.
 * da-block-collection: header/footer + remaining sections
 */
async function loadLazy(doc) {
  const main = doc.querySelector('main');
  await loadSections(main);

  const { hash } = window.location;
  const element = hash ? doc.getElementById(hash.substring(1)) : false;
  if (hash && element) element.scrollIntoView();

  // da-block-collection loads header/footer lazily — survey has neither
  // loadHeader(doc.querySelector('header'));
  // loadFooter(doc.querySelector('footer'));

  loadCSS(`${window.hlx.codeBasePath}/styles/lazy-styles.css`);
}

/**
 * Loads everything that happens post-LCP (analytics, delayed JS, etc.)
 * Fires 3 seconds after LCP.
 */
function loadDelayed() {
  window.setTimeout(() => import('./delayed.js'), 3000);
}

async function loadPage() {
  await loadEager(document);
  await loadLazy(document);
  loadDelayed();
}

loadPage();
