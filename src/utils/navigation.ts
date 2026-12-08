import { ConfigPageKey, NavItemConfig, SITE_CONFIG } from '../../site.config';

export const KNOWN_ROUTE_SEGMENTS = new Set<string>([
  ...Object.values(SITE_CONFIG.pageRoutes)
    .flatMap((route) => route.paths)
    .filter(Boolean),
  'mrs-vault',
]);

export function getNormalizedPathSegments(): string[] {
  if (typeof window === 'undefined') return [];
  const rawSegments = window.location.pathname.split('/').filter(Boolean);
  if (window.location.hostname.endsWith('github.io') && rawSegments.length > 0) {
    const first = rawSegments[0];
    if (!KNOWN_ROUTE_SEGMENTS.has(first)) {
      return rawSegments.slice(1);
    }
  }
  return rawSegments;
}

export function getAppBasePathname(): string {
  if (typeof window === 'undefined') return '/';
  const rawSegments = window.location.pathname.split('/').filter(Boolean);
  if (
    window.location.hostname.endsWith('github.io') &&
    rawSegments.length > 0 &&
    !KNOWN_ROUTE_SEGMENTS.has(rawSegments[0])
  ) {
    return `/${rawSegments[0]}/`;
  }
  return '/';
}

export function getPrimaryRouteSlug(page: ConfigPageKey): string {
  if (page === 'home') return '';
  return SITE_CONFIG.pageRoutes[page]?.paths[0] || '';
}

export function resolvePageHref(page: ConfigPageKey, sectionId?: string): string {
  const basePath = getAppBasePathname();
  const slug = getPrimaryRouteSlug(page);
  const pathPart = slug ? `${basePath}${slug}/` : basePath;
  if (sectionId && sectionId !== 'home') {
    return `${pathPart}#${sectionId}`;
  }
  return pathPart;
}

export function resolveNavItemHref(item: NavItemConfig): string {
  if (item.target === 'page' && item.page) {
    return resolvePageHref(item.page, item.sectionId);
  }
  const basePath = getAppBasePathname();
  const sectionId = item.sectionId || item.id;
  return sectionId === 'home' ? basePath : `${basePath}#${sectionId}`;
}

export function resolveAssetUrl(pathValue: string): string {
  if (!pathValue) return pathValue;
  if (
    pathValue.startsWith('http://') ||
    pathValue.startsWith('https://') ||
    pathValue.startsWith('data:') ||
    pathValue.startsWith('blob:')
  ) {
    return pathValue;
  }
  const basePath = getAppBasePathname();
  const cleaned = pathValue.replace(/^\.?\//, '');
  return `${basePath}${cleaned}`;
}

export function resolveWebpUrl(pathValue: string): string | null {
  if (!pathValue || !/\.jpe?g$/i.test(pathValue)) return null;
  if (
    pathValue.startsWith('http://') ||
    pathValue.startsWith('https://') ||
    pathValue.startsWith('data:') ||
    pathValue.startsWith('blob:')
  ) {
    return null;
  }
  return resolveAssetUrl(pathValue.replace(/\.jpe?g$/i, '.webp'));
}
