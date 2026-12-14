/** Адрес сайта для ссылок в поиске и мессенджерах, без косой черты в конце. */
export function siteUrl(): string {
  const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const url =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (vercelDomain ? `https://${vercelDomain}` : 'http://localhost:3000');
  return url.replace(/\/+$/, '');
}
