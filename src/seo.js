/**
 * Phoenix Static Kit — SEO Helper
 * Programmatically sets the document title, meta description, canonical URL,
 * robots directive, and language — useful for JS-rendered static pages or
 * components in Next.js/Astro/Vite that need to set these at runtime.
 */

function upsertMeta(name, content, attr = 'name') {
  if (content == null) return;
  let el = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (href == null) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * @param {Object} options
 * @param {string} [options.title] - Sets document.title.
 * @param {string} [options.description] - Sets <meta name="description">.
 * @param {string} [options.canonical] - Sets <link rel="canonical">.
 * @param {string} [options.robots] - Sets <meta name="robots">, defaults to "index, follow".
 * @param {string} [options.lang] - Sets <html lang="...">.
 */
export function setSEO({ title, description, canonical, robots = 'index, follow', lang } = {}) {
  if (title) document.title = title;
  upsertMeta('description', description);
  upsertMeta('robots', robots);
  upsertLink('canonical', canonical);
  if (lang) document.documentElement.setAttribute('lang', lang);
}
