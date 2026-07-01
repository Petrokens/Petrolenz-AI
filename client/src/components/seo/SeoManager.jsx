import { useLocation } from 'react-router-dom';
import { getPageSeo } from '@/config/seo';
import PageMeta from './PageMeta';

/**
 * Route-aware SEO: reads pathname, resolves metadata from config, and updates document head.
 */
export default function SeoManager() {
  const { pathname } = useLocation();
  const seo = getPageSeo(pathname);

  return (
    <PageMeta
      title={seo.title}
      description={seo.description}
      keywords={seo.keywords}
      path={seo.path}
      ogType={seo.ogType}
      robots={seo.robots}
      structuredData={seo.structuredData}
      includeGlobalSchema={seo.includeGlobalSchema !== false}
    />
  );
}
