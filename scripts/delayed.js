// scripts/delayed.js
// Loads after LCP. Add analytics, RUM, or other deferred scripts here.
// eslint-disable-next-line import/no-unresolved
import { sampleRUM } from './aem.js';

sampleRUM('lazy');
sampleRUM('cwv');
