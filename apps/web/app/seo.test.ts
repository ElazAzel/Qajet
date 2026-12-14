import { afterEach, describe, expect, it, vi } from 'vitest';
import robots from './robots';
import sitemap from './sitemap';

afterEach(() => vi.unstubAllEnvs());

describe('страницы для поиска', () => {
  it('открывает публичные страницы и закрывает кабинеты, документы и ссылки поставщиков', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://qajet.example');
    const { rules, sitemap: map } = robots();
    const rule = Array.isArray(rules) ? rules[0] : rules;
    expect(rule?.allow).toBe('/');
    for (const path of [
      '/buyer',
      '/supplier',
      '/concierge',
      '/admin',
      '/documents',
      '/rfq',
      '/api',
    ])
      expect(rule?.disallow).toContain(path);
    expect(map).toBe('https://qajet.example/sitemap.xml');
  });

  it('перечисляет только публичные страницы с полным адресом', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://qajet.example/');
    expect(sitemap().map((entry) => entry.url)).toEqual([
      'https://qajet.example/',
      'https://qajet.example/collections',
      'https://qajet.example/startupbattle',
      'https://qajet.example/terms',
      'https://qajet.example/privacy',
    ]);
  });

  it('без настройки берёт production-домен Vercel, а не localhost', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'qajet.vercel.example');
    expect(robots().sitemap).toBe('https://qajet.vercel.example/sitemap.xml');
  });
});
