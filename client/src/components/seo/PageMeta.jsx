import { useEffect } from 'react';
import {
  SITE,
  SITE_ORIGIN,
  getOrganizationSchema,
  getSoftwareApplicationSchema,
  getWebSiteSchema,
  resolveCanonicalUrl,
} from '@/config/seo';

function upsertMetaByName(name, content) {
  if (content == null || content === '') return;
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertMetaByProperty(property, content) {
  if (content == null || content === '') return;
  let el = document.querySelector(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (!href) return;
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(id, data) {
  if (!data) return;
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

/**
 * Updates document title, meta tags, Open Graph, Twitter Card, canonical URL, and JSON-LD.
 */
export default function PageMeta({
  title,
  description,
  keywords,
  path = '/',
  canonical,
  ogType = 'website',
  ogImage,
  robots = 'index, follow',
  structuredData,
  includeGlobalSchema = true,
}) {
  const structuredDataKey = structuredData ? JSON.stringify(structuredData) : '';

  useEffect(() => {
    const canonicalUrl = canonical || resolveCanonicalUrl(path);
    const imageUrl = ogImage || `${SITE_ORIGIN}${SITE.ogImagePath}`;
    const fullTitle = title || SITE.defaultTitle;

    document.title = fullTitle;

    upsertMetaByName('description', description || SITE.defaultDescription);
    upsertMetaByName('keywords', keywords || SITE.defaultKeywords);
    upsertMetaByName('author', SITE.legalName);
    upsertMetaByName('robots', robots);
    upsertMetaByName('theme-color', '#0B4D99');

    upsertMetaByProperty('og:title', fullTitle);
    upsertMetaByProperty('og:description', description || SITE.defaultDescription);
    upsertMetaByProperty('og:type', ogType);
    upsertMetaByProperty('og:url', canonicalUrl);
    upsertMetaByProperty('og:image', imageUrl);
    upsertMetaByProperty('og:site_name', SITE.name);
    upsertMetaByProperty('og:locale', SITE.locale);

    upsertMetaByName('twitter:card', 'summary_large_image');
    upsertMetaByName('twitter:title', fullTitle);
    upsertMetaByName('twitter:description', description || SITE.defaultDescription);
    upsertMetaByName('twitter:image', imageUrl);

    upsertLink('canonical', canonicalUrl);

    if (includeGlobalSchema) {
      upsertJsonLd('seo-organization', getOrganizationSchema());
      upsertJsonLd('seo-website', getWebSiteSchema());
      upsertJsonLd('seo-software', getSoftwareApplicationSchema());
    }

    upsertJsonLd('seo-page', structuredDataKey ? JSON.parse(structuredDataKey) : null);

    return () => {
      const pageLd = document.getElementById('seo-page');
      if (pageLd) pageLd.textContent = '';
    };
  }, [
    title,
    description,
    keywords,
    path,
    canonical,
    ogType,
    ogImage,
    robots,
    structuredDataKey,
    includeGlobalSchema,
  ]);

  return null;
}
