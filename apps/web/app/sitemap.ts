import type { MetadataRoute } from 'next';
import { siteUrl } from './lib/site-url';

const PUBLIC_PATHS = ['/', '/collections', '/startupbattle', '/terms', '/privacy'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({ url: `${siteUrl()}${path}` }));
}
