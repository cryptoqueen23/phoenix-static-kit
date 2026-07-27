/**
 * Phoenix Static Kit — Open Graph & Twitter Card Metadata
 * Programmatically sets og:* and twitter:* meta tags for link previews
 * on social platforms and messaging apps.
 */

function upsertMeta(property, content) {
  if (content == null) return;
  let el = document.head.querySelector(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertNameMeta(name, content) {
  if (content == null) return;
  let el = document.head.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * @param {Object} options
 * @param {string} [options.title] - og:title / twitter:title
 * @param {string} [options.description] - og:description / twitter:description
 * @param {string} [options.image] - og:image / twitter:image (absolute URL recommended)
 * @param {string} [options.url] - og:url (canonical URL of the page)
 * @param {string} [options.type] - og:type, defaults to "website"
 * @param {string} [options.siteName] - og:site_name
 * @param {string} [options.twitterCard] - twitter:card, defaults to "summary_large_image"
 */
export function setOpenGraph({
  title,
  description,
  image,
  url,
  type = 'website',
  siteName,
  twitterCard = 'summary_large_image',
} = {}) {
  upsertMeta('og:title', title);
  upsertMeta('og:description', description);
  upsertMeta('og:image', image);
  upsertMeta('og:url', url);
  upsertMeta('og:type', type);
  upsertMeta('og:site_name', siteName);

  upsertNameMeta('twitter:card', twitterCard);
  upsertNameMeta('twitter:title', title);
  upsertNameMeta('twitter:description', description);
  upsertNameMeta('twitter:image', image);
}
