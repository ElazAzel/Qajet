import type { MetadataRoute } from 'next';
import { siteUrl } from './lib/site-url';

/** Подсказка поисковикам. Доступ к кабинетам защищают вход и RLS, а не этот файл. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin',
        '/api',
        '/auth',
        '/buyer',
        '/concierge',
        '/documents',
        '/login',
        '/metrics',
        '/rfq',
        '/supplier',
      ],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
