// This demo imports straight from the source modules — no build step required.
import {
  initMobileMenu,
  initDarkMode,
  setSEO,
  setOpenGraph,
  initCopyrightYear,
  initFormValidation,
  injectSkipLink,
  announce,
  initModal,
} from '../src/index.js';

injectSkipLink({ targetSelector: 'main' });
initDarkMode();
initMobileMenu();
initModal('#welcome-modal');
initCopyrightYear({ startYear: 2024 });

initFormValidation('#signup-form', {
  onValid(form) {
    const successEl = document.getElementById('form-success');
    successEl.textContent = `Thanks, ${form.name.value}! Your account would be created here.`;
    announce('Form submitted successfully.');
    form.reset();
  },
});

setSEO({
  title: 'Phoenix Static Kit — Demo',
  description: 'Live demo of Phoenix Static Kit, a beginner-friendly vanilla JavaScript SDK for static websites.',
  canonical: 'https://example.com/demo/',
  lang: 'en',
});

setOpenGraph({
  title: 'Phoenix Static Kit — Demo',
  description: 'A beginner-friendly, dependency-free vanilla JS SDK for static websites.',
  url: 'https://example.com/demo/',
  siteName: 'Phoenix Static Kit',
  image: 'https://example.com/og-image.png',
});

const output = document.getElementById('seo-output');
if (output) {
  const getMeta = (selector) => document.head.querySelector(selector)?.getAttribute('content') ?? '(not set)';
  output.textContent = [
    `document.title: ${document.title}`,
    `meta[description]: ${getMeta('meta[name="description"]')}`,
    `link[canonical]: ${document.head.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '(not set)'}`,
    `og:title: ${getMeta('meta[property="og:title"]')}`,
    `og:description: ${getMeta('meta[property="og:description"]')}`,
    `og:image: ${getMeta('meta[property="og:image"]')}`,
    `twitter:card: ${getMeta('meta[name="twitter:card"]')}`,
  ].join('\n');
}
