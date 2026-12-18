import { BRAND_DESCRIPTION, BRAND_NAME, BRAND_TAGLINE, SITE_URL } from '../config/constants';

export interface SeoConfig {
  title: string;
  description?: string;
  image?: string;
  path?: string;
  type?: 'website' | 'SoftwareApplication';
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | null;
}

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applySeoMetadata(config: SeoConfig): () => void {
  const fullTitle =
    config.title === BRAND_NAME
      ? `${BRAND_NAME} — ${BRAND_TAGLINE}`
      : `${config.title} | ${BRAND_NAME}`;
  const description = config.description || BRAND_DESCRIPTION;
  const canonicalUrl = `${SITE_URL}${config.path || '/'}`;

  document.title = fullTitle;
  upsertMeta('name', 'description', description);
  upsertMeta('property', 'og:title', fullTitle);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:type', config.type === 'SoftwareApplication' ? 'article' : 'website');
  upsertMeta('name', 'robots', config.noIndex ? 'noindex, nofollow' : 'index, follow');

  if (config.image && config.image.startsWith('http')) {
    upsertMeta('property', 'og:image', config.image);
  }
  upsertCanonical(canonicalUrl);

  const scriptId = 'meraj-json-ld';
  const existingScript = document.getElementById(scriptId);
  if (existingScript) {
    existingScript.remove();
  }

  if (config.jsonLd) {
    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(config.jsonLd);
    document.head.appendChild(script);
  }

  return () => {
    const activeScript = document.getElementById(scriptId);
    if (activeScript) activeScript.remove();
  };
}
