import React, { useState, useEffect, useRef, Suspense } from 'react';
import { SITE_CONFIG, ConfigPageKey, NavItemConfig } from '../site.config';
import {
  getNormalizedPathSegments,
  getAppBasePathname,
  resolvePageHref,
  resolveAssetUrl,
} from './utils/navigation';
import { BackendSyncProvider, useBackendSync } from './context/BackendSyncContext';
import { Navbar, AppPageRoute } from './components/Navbar';
import { Hero } from './components/Hero';
import { MissionStrip } from './components/MissionStrip';
import { AboutSection } from './components/AboutSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { ProgramsSection } from './components/ProgramsSection';
import { ImpactSection } from './components/ImpactSection';
import { TransparencySection } from './components/TransparencySection';
import { GetInvolvedSection } from './components/GetInvolvedSection';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_MEASUREMENT_ID = 'G-MHD3ZBFGMP';

// Code-split owner console, secondary pages, modal, and delayed nudge to shrink initial JS payload
const LazyVaultConsole = React.lazy(() =>
  import('./components/BrainControlConsole').then((m) => ({ default: m.BrainControlConsole }))
);
const LazyTransparencyPage = React.lazy(() =>
  import('./pages/TransparencyPage').then((m) => ({ default: m.TransparencyPage }))
);
const LazyDonatePage = React.lazy(() =>
  import('./pages/DonatePage').then((m) => ({ default: m.DonatePage }))
);
const LazyLegalPage = React.lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.LegalPage }))
);
const LazyNotFoundPage = React.lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const LazyDonationModal = React.lazy(() =>
  import('./components/DonationModal').then((m) => ({ default: m.DonationModal }))
);
const LazyLiveSupporterWidget = React.lazy(() =>
  import('./components/LiveSupporterWidget').then((m) => ({ default: m.LiveSupporterWidget }))
);

function getSectionTargetId(item: NavItemConfig): string {
  return item.sectionId || item.id;
}

const ALL_CONFIGURED_NAV_ITEMS: NavItemConfig[] = [
  ...SITE_CONFIG.navigation,
  ...SITE_CONFIG.footerLinks,
  ...SITE_CONFIG.legalLinks,
  ...(SITE_CONFIG.mobileFeaturedActions || []),
];

const HOME_SECTION_ANCHORS = new Set<string>([
  ...ALL_CONFIGURED_NAV_ITEMS.filter((item) => item.target === 'section').map(getSectionTargetId),
  ...SITE_CONFIG.sectionAnchors,
]);

interface ResolvedLocation {
  page: AppPageRoute;
  sectionId: string | null;
}

function isPrivateVaultRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.replace(/\/+$/, '') || '/';
  const h = window.location.hash;
  return p === '/mrs-vault' || p.endsWith('/mrs-vault') || h === '#mrs-vault' || h === '#/mrs-vault';
}

function findPageByPathSegments(joined: string): AppPageRoute | null {
  if (!joined) return 'home';
  const matchedPath = Object.values(SITE_CONFIG.pageRoutes).find((route) =>
    route.paths.includes(joined)
  );
  return matchedPath ? matchedPath.id : null;
}

function getQuerySectionParam(): string | null {
  if (typeof window === 'undefined' || !window.location.search) return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const val = params.get('section')?.trim();
    return val || null;
  } catch {
    return null;
  }
}

function resolveRouteFromLocation(): ResolvedLocation {
  if (typeof window === 'undefined') return { page: 'home', sectionId: null };

  const segments = getNormalizedPathSegments();
  const joinedPath = segments.join('/');
  const pathMatchedPage = findPageByPathSegments(joinedPath);
  const querySection = getQuerySectionParam();

  const hash = window.location.hash;
  if (hash && hash !== '#') {
    if (hash.startsWith('#/')) {
      const normalized = hash.replace(/\/+$/, '');
      const [rawRouteWithQuery, explicitAnchor] = normalized.split('#').filter(Boolean);
      const [routePart, hashQuery] = (rawRouteWithQuery || '').split('?');
      const cleanRouteHash = routePart ? `#${routePart}` : '#';
      const hashSectionParam = hashQuery
        ? new URLSearchParams(hashQuery).get('section')?.trim() || null
        : null;
      const targetSection = explicitAnchor || hashSectionParam || querySection || null;

      const matchedPage = (Object.values(SITE_CONFIG.pageRoutes) as Array<{
        id: ConfigPageKey;
        hash: string;
      }>).find((route) => route.hash === cleanRouteHash);

      if (matchedPage) {
        return { page: matchedPage.id, sectionId: targetSection };
      }
      if (cleanRouteHash === '#') {
        return { page: 'home', sectionId: targetSection };
      }
      return { page: 'not-found', sectionId: null };
    }

    const anchor = hash.slice(1);

    // If URL pathname already points to a dedicated sub-page (e.g. /transparency#fund-allocation)
    if (pathMatchedPage && pathMatchedPage !== 'home') {
      return { page: pathMatchedPage, sectionId: anchor };
    }

    if (HOME_SECTION_ANCHORS.has(anchor)) {
      return { page: 'home', sectionId: anchor };
    }

    const matchedByAnchor = Object.values(SITE_CONFIG.pageRoutes).find((route) =>
      route.paths.includes(anchor)
    );
    return matchedByAnchor
      ? { page: matchedByAnchor.id, sectionId: querySection }
      : { page: 'not-found', sectionId: null };
  }

  if (pathMatchedPage) {
    return { page: pathMatchedPage, sectionId: querySection };
  }
  return { page: 'not-found', sectionId: null };
}

function scrollToTargetSection(sectionId: string) {
  if (sectionId === 'home') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function resolveCanonicalUrl(
  page: AppPageRoute,
  basePath: string,
  origin: string,
  isVaultRoute: boolean
): string | null {
  if (isVaultRoute || page === 'not-found') {
    return null;
  }

  const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
  const routeMeta = SITE_CONFIG.pageRoutes[page] || SITE_CONFIG.pageRoutes.home;
  const primarySlug = page === 'home' ? '' : routeMeta.paths[0] || '';

  if (!primarySlug) {
    return `${origin}${normalizedBase}`;
  }

  const cleanBase = normalizedBase.replace(/\/$/, '');
  return `${origin}${cleanBase}/${primarySlug}/`;
}

function upsertMetaTag(attr: 'name' | 'property', key: string, value: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

function MainApp() {
  const { content } = useBackendSync();
  const initialLocation = useRef<ResolvedLocation>(resolveRouteFromLocation());
  const pendingSectionRef = useRef<string | null>(initialLocation.current.sectionId);
  const hasTrackedInitialPageViewRef = useRef(false);

  const [isVaultRoute, setIsVaultRoute] = useState<boolean>(isPrivateVaultRoute);
  const [currentPage, setCurrentPage] = useState<AppPageRoute>(initialLocation.current.page);
  const [activeSection, setActiveSection] = useState<string>(
    initialLocation.current.sectionId || 'home'
  );
  const [isDonateModalOpen, setIsDonateModalOpen] = useState(false);
  const [donateCause, setDonateCause] = useState<string>(
    'Healthcare, Education & Essential Relief'
  );

  useEffect(() => {
    const syncRoute = () => {
      setIsVaultRoute(isPrivateVaultRoute());
      const resolved = resolveRouteFromLocation();
      pendingSectionRef.current = resolved.sectionId;
      setCurrentPage(resolved.page);
      if (resolved.sectionId && resolved.page === 'home') {
        setActiveSection(resolved.sectionId);
      }
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    const baseName = content.foundationInfo?.name || SITE_CONFIG.organization.name;
    const basePath = getAppBasePathname();
    const origin = window.location.origin;

    const routeMeta = SITE_CONFIG.pageRoutes[currentPage] || SITE_CONFIG.pageRoutes.home;
    const nextTitle = isVaultRoute
      ? `Owner Vault | ${baseName}`
      : baseName === SITE_CONFIG.organization.name
        ? routeMeta.seoTitle
        : currentPage === 'home'
          ? `${baseName} – ${routeMeta.titlePrefix}`
          : `${routeMeta.titlePrefix} | ${baseName}`;

    const nextDescription = isVaultRoute
      ? `${baseName} administrative configuration workspace.`
      : routeMeta.description || content.foundationInfo?.mission || SITE_CONFIG.organization.heroMission;

    document.title = nextTitle;

    const canonicalHref = resolveCanonicalUrl(
      currentPage,
      basePath,
      origin,
      isVaultRoute
    );
    const existingCanonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalHref) {
      const canonicalLink = existingCanonical || document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      canonicalLink.setAttribute('href', canonicalHref);
      if (!existingCanonical) {
        document.head.appendChild(canonicalLink);
      }
    } else if (existingCanonical) {
      existingCanonical.remove();
    }

    const rawLogoPath =
      content.foundationInfo?.logo && content.foundationInfo.logo !== '/logo.png'
        ? content.foundationInfo.logo
        : SITE_CONFIG.organization.logoPath;
    const resolvedLogoUrl = new URL(resolveAssetUrl(rawLogoPath), origin).href;
    const resolvedOgImageUrl = new URL(
      resolveAssetUrl(SITE_CONFIG.organization.ogImagePath),
      origin
    ).href;
    const ogUrlValue = canonicalHref || `${origin}${window.location.pathname}`;
    const imageAlt = `${baseName} — ${SITE_CONFIG.organization.tagline}`;

    upsertMetaTag(
      'name',
      'robots',
      isVaultRoute || currentPage === 'not-found' ? 'noindex, nofollow' : 'index, follow'
    );
    upsertMetaTag('name', 'description', nextDescription);
    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:locale', 'en_US');
    upsertMetaTag('property', 'og:site_name', baseName);
    upsertMetaTag('property', 'og:url', ogUrlValue);
    upsertMetaTag('property', 'og:title', nextTitle);
    upsertMetaTag('property', 'og:description', nextDescription);
    upsertMetaTag('property', 'og:image', resolvedOgImageUrl);
    upsertMetaTag('property', 'og:image:width', '1200');
    upsertMetaTag('property', 'og:image:height', '630');
    upsertMetaTag('property', 'og:image:alt', imageAlt);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', nextTitle);
    upsertMetaTag('name', 'twitter:description', nextDescription);
    upsertMetaTag('name', 'twitter:image', resolvedOgImageUrl);
    upsertMetaTag('name', 'twitter:image:alt', imageAlt);

    const schemaScript = document.getElementById('org-schema');
    if (schemaScript && schemaScript.textContent) {
      try {
        const parsed = JSON.parse(schemaScript.textContent);
        const homeUrl = `${origin}${basePath}`;
        const activeSocialUrls = SITE_CONFIG.socialLinks
          .map((s) => s.url)
          .filter((url) => url && (url.startsWith('https://') || url.startsWith('http://')));
        const missionText =
          content.foundationInfo?.mission || SITE_CONFIG.organization.heroMission;

        if (Array.isArray(parsed['@graph'])) {
          const updatedGraph = parsed['@graph']
            .filter((node: Record<string, unknown>) => node['@type'] !== 'BreadcrumbList')
            .map((node: Record<string, unknown>) => {
              if (node['@type'] === 'NGO') {
                const ngoNode: Record<string, unknown> = {
                  ...node,
                  name: baseName,
                  url: homeUrl,
                  logo: resolvedLogoUrl,
                  image: resolvedOgImageUrl,
                  description: missionText,
                };
                if (activeSocialUrls.length > 0) {
                  ngoNode.sameAs = activeSocialUrls;
                } else {
                  delete ngoNode.sameAs;
                }
                return ngoNode;
              }
              if (node['@type'] === 'WebSite') {
                return {
                  ...node,
                  name: baseName,
                  url: homeUrl,
                  description: SITE_CONFIG.pageRoutes.home.description,
                };
              }
              return node;
            });

          if (currentPage !== 'home' && currentPage !== 'not-found' && !isVaultRoute && canonicalHref) {
            updatedGraph.push({
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: homeUrl },
                { '@type': 'ListItem', position: 2, name: routeMeta.label, item: canonicalHref },
              ],
            });
          }
          parsed['@graph'] = updatedGraph;
        } else {
          parsed.name = baseName;
          parsed.url = homeUrl;
          parsed.logo = resolvedLogoUrl;
          parsed.description = missionText;
        }
        schemaScript.textContent = JSON.stringify(parsed);
      } catch {
        // ignore JSON-LD parse error
      }
    }
  }, [
    currentPage,
    isVaultRoute,
    content.foundationInfo?.name,
    content.foundationInfo?.logo,
    content.foundationInfo?.mission
  ]);

  useEffect(() => {
    if (!hasTrackedInitialPageViewRef.current) {
      hasTrackedInitialPageViewRef.current = true;
      return;
    }
    if (isVaultRoute || typeof window.gtag !== 'function') return;
    window.gtag('event', 'page_view', {
      send_to: GA_MEASUREMENT_ID,
      page_title: document.title,
      page_location: window.location.href,
      page_path: window.location.pathname + window.location.search
    });
  }, [currentPage, isVaultRoute]);

  useEffect(() => {
    if (isVaultRoute || !pendingSectionRef.current) return;
    const targetSection = pendingSectionRef.current;
    const rafId = window.requestAnimationFrame(() => {
      scrollToTargetSection(targetSection);
      pendingSectionRef.current = null;
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [currentPage, isVaultRoute]);

  useEffect(() => {
    if (currentPage !== 'home' || isVaultRoute || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const sectionIds = Array.from(HOME_SECTION_ANCHORS);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [currentPage, isVaultRoute]);

  const handleExitVault = () => {
    try {
      const basePath = getAppBasePathname();
      window.history.pushState({}, '', basePath);
    } catch {
      window.location.hash = '';
    }
    setIsVaultRoute(false);
    setCurrentPage('home');
    setActiveSection('home');
  };

  if (isVaultRoute) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-canvas" aria-busy="true" />}>
        <LazyVaultConsole onExit={handleExitVault} />
      </Suspense>
    );
  }

  const navigateToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const nextUrl = `${getAppBasePathname()}#${sectionId}`;

    if (currentPage !== 'home') {
      pendingSectionRef.current = sectionId;
      setCurrentPage('home');
      try {
        window.history.pushState({}, '', nextUrl);
      } catch {
        window.location.hash = sectionId;
      }
      return;
    }

    try {
      window.history.replaceState({}, '', nextUrl);
    } catch {
      window.location.hash = sectionId;
    }
    scrollToTargetSection(sectionId);
  };

  const navigateToPage = (page: AppPageRoute, sectionId?: string) => {
    const nextUrl = resolvePageHref(page, sectionId);
    const routeHash = SITE_CONFIG.pageRoutes[page]?.hash || SITE_CONFIG.pageRoutes.home.hash;

    try {
      window.history.pushState({}, '', nextUrl);
    } catch {
      window.location.hash = sectionId ? `${routeHash}#${sectionId}` : routeHash;
    }

    if (page === currentPage) {
      pendingSectionRef.current = null;
      if (sectionId) {
        scrollToTargetSection(sectionId);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    pendingSectionRef.current = sectionId || null;
    setCurrentPage(page);
    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavItemSelect = (item: NavItemConfig) => {
    if (item.target === 'page' && item.page) {
      navigateToPage(item.page, item.sectionId);
    } else {
      navigateToSection(getSectionTargetId(item));
    }
  };

  const handleOpenDonate = (cause?: string) => {
    if (cause) setDonateCause(cause);
    setIsDonateModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink relative overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 btn-primary px-4 py-2 text-sm"
      >
        Skip to main content
      </a>

      <Navbar
        currentPage={currentPage}
        activeSection={activeSection}
        onSelectNavItem={handleNavItemSelect}
        onOpenDonate={() => handleOpenDonate()}
      />

      <main id="main-content" className="flex-1 animate-fadeIn">
        {currentPage === 'transparency' ? (
          <Suspense fallback={<div className="min-h-[60vh] bg-canvas" aria-busy="true" />}>
            <LazyTransparencyPage
              onBackHome={() => navigateToSection('home')}
              onOpenDonatePage={() => navigateToPage('donate')}
            />
          </Suspense>
        ) : currentPage === 'donate' ? (
          <Suspense fallback={<div className="min-h-[60vh] bg-canvas" aria-busy="true" />}>
            <LazyDonatePage
              onBackHome={() => navigateToSection('home')}
              onOpenTransparencyPage={() => navigateToPage('transparency')}
            />
          </Suspense>
        ) : currentPage === 'privacy' ? (
          <Suspense fallback={<div className="min-h-[60vh] bg-canvas" aria-busy="true" />}>
            <LazyLegalPage type="privacy" onBackHome={() => navigateToSection('home')} />
          </Suspense>
        ) : currentPage === 'terms' ? (
          <Suspense fallback={<div className="min-h-[60vh] bg-canvas" aria-busy="true" />}>
            <LazyLegalPage type="terms" onBackHome={() => navigateToSection('home')} />
          </Suspense>
        ) : currentPage === 'not-found' ? (
          <Suspense fallback={<div className="min-h-[60vh] bg-canvas" aria-busy="true" />}>
            <LazyNotFoundPage onBackHome={() => navigateToSection('home')} />
          </Suspense>
        ) : (
          <>
            <Hero
              onSupportNow={() => handleOpenDonate('General Humanitarian Reserve')}
              onLearnMore={() => navigateToSection('about')}
            />
            <MissionStrip />
            <AboutSection />
            <HowItWorksSection
              onSupportNow={() => handleOpenDonate('Zero-Cost Sponsor Giving')}
              onOpenDonatePage={() => navigateToPage('donate')}
            />
            <ProgramsSection onOpenDonate={(cause) => handleOpenDonate(cause)} />
            <ImpactSection />
            <TransparencySection
              onOpenTransparencyPage={() => navigateToPage('transparency')}
            />
            <GetInvolvedSection
              onOpenDonatePage={() => navigateToPage('donate')}
              onJumpToContact={() => navigateToSection('contact')}
            />
            <FaqSection />
            <ContactSection />
          </>
        )}
      </main>

      <Footer onSelectNavItem={handleNavItemSelect} />

      {isDonateModalOpen && (
        <Suspense fallback={null}>
          <LazyDonationModal
            isOpen={isDonateModalOpen}
            onClose={() => setIsDonateModalOpen(false)}
            defaultCause={donateCause}
            onOpenDonatePage={() => navigateToPage('donate')}
          />
        </Suspense>
      )}

      <Suspense fallback={null}>
        <LazyLiveSupporterWidget />
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <BackendSyncProvider>
      <MainApp />
    </BackendSyncProvider>
  );
}
