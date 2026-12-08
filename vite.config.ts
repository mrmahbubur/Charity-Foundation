import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, type Plugin } from 'vite';
import { SITE_CONFIG } from './site.config';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(rootDir, 'src');
const publicDir = path.resolve(rootDir, 'public');
const distDir = path.resolve(rootDir, 'dist');

const SITE_URL = SITE_CONFIG.organization.siteUrl.replace(/\/+$/, '');

interface StaticRouteSpec {
  slug: string;
  label: string;
  title: string;
  description: string;
  h1: string;
  summary: string;
}

const INNER_ROUTE_SPECS: StaticRouteSpec[] = [
  {
    slug: 'donate',
    label: SITE_CONFIG.pageRoutes.donate.label,
    title: SITE_CONFIG.pageRoutes.donate.seoTitle,
    description: SITE_CONFIG.pageRoutes.donate.description,
    h1: 'How Phase 1 Online Fund-Collection Works',
    summary:
      'Support M R S Charity Foundation at zero personal cost. Every click opens a verified commercial sponsor destination in a new tab to build reserves for future healthcare, education, and relief programs.',
  },
  {
    slug: 'transparency',
    label: SITE_CONFIG.pageRoutes.transparency.label,
    title: SITE_CONFIG.pageRoutes.transparency.seoTitle,
    description: SITE_CONFIG.pageRoutes.transparency.description,
    h1: 'Financial Transparency & Stewardship',
    summary:
      'Review how net sponsor proceeds during Phase 1 Online Fund-Collection are planned: 88% direct program reserve, 8% future field launch coordination, and 4% digital portal hosting.',
  },
  {
    slug: 'privacy-policy',
    label: SITE_CONFIG.pageRoutes.privacy.label,
    title: SITE_CONFIG.pageRoutes.privacy.seoTitle,
    description: SITE_CONFIG.pageRoutes.privacy.description,
    h1: 'Privacy Policy',
    summary:
      'Learn how M R S Charity Foundation operates online without requesting credit cards, bank transfers, or financial payment credentials from general visitors.',
  },
  {
    slug: 'terms',
    label: SITE_CONFIG.pageRoutes.terms.label,
    title: SITE_CONFIG.pageRoutes.terms.seoTitle,
    description: SITE_CONFIG.pageRoutes.terms.description,
    h1: 'Terms of Use',
    summary:
      'Review participation guidelines, third-party sponsor link disclosures, and Phase 1 Online Fund-Collection terms for M R S Charity Foundation.',
  },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRouteHtml(baseHtml: string, route: StaticRouteSpec): string {
  const routeUrl = `${SITE_URL}/${route.slug}/`;
  const escapedTitle = escapeHtml(route.title);
  const escapedDesc = escapeHtml(route.description);

  let html = baseHtml
    // Strip home-only hero image preload from inner route HTML
    .replace(/<link[\s\S]*?rel="preload"[\s\S]*?hero-education\.webp"[\s\S]*?\/>\s*/i, '')
    // Rewrite nested relative assets/icons emitted by Vite (e.g. ./assets/*, ./logo.png)
    .replace(/(src|href)="\.\//g, '$1="../');

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapedTitle}</title>`);

  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta\n      name="description"\n      content="${escapedDesc}"\n    />`
  );

  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${routeUrl}" />`
  );

  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${routeUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapedTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta\n      property="og:description"\n      content="${escapedDesc}"\n    />`
  );

  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapedTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta\n      name="twitter:description"\n      content="${escapedDesc}"\n    />`
  );

  // Add BreadcrumbList structured data node for inner route
  html = html.replace(
    /<script id="org-schema" type="application\/ld\+json">([\s\S]*?)<\/script>/i,
    (_full, jsonBody: string) => {
      try {
        const schemaObj = JSON.parse(jsonBody);
        if (Array.isArray(schemaObj['@graph'])) {
          schemaObj['@graph'].push({
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: `${SITE_URL}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: route.label,
                item: routeUrl,
              },
            ],
          });
        }
        return `<script id="org-schema" type="application/ld+json">\n${JSON.stringify(schemaObj, null, 2)}\n    </script>`;
      } catch {
        return `<script id="org-schema" type="application/ld+json">${jsonBody}</script>`;
      }
    }
  );

  const noscriptBlock = `<noscript>
      <main style="max-width:720px;margin:2rem auto;padding:1.5rem;font-family:sans-serif;line-height:1.6;">
        <h1>${escapeHtml(route.h1)}</h1>
        <p>${escapeHtml(route.summary)}</p>
        <nav aria-label="Portal Navigation">
          <ul>
            <li><a href="../">Home — M R S Charity Foundation</a></li>
            <li><a href="../donate/">How Free Giving Works</a></li>
            <li><a href="../transparency/">Transparency &amp; Governance</a></li>
            <li><a href="../privacy-policy/">Privacy Policy</a></li>
            <li><a href="../terms/">Terms of Use</a></li>
            <li><a href="mailto:${escapeHtml(SITE_CONFIG.contact.email)}">${escapeHtml(SITE_CONFIG.contact.email)}</a></li>
          </ul>
        </nav>
      </main>
    </noscript>`;

  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, noscriptBlock);
  return html;
}

function build404Html(baseHtml: string): string {
  const meta404 = SITE_CONFIG.pageRoutes['not-found'];
  const escapedTitle = escapeHtml(meta404.seoTitle);
  const escapedDesc = escapeHtml(meta404.description);

  let html = baseHtml.replace(
    /<link[\s\S]*?rel="preload"[\s\S]*?hero-education\.webp"[\s\S]*?\/>\s*/i,
    ''
  );
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapedTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta\n      name="description"\n      content="${escapedDesc}"\n    />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="noindex, nofollow" />`
  );
  html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>\s*/i, '');
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapedTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta\n      property="og:description"\n      content="${escapedDesc}"\n    />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapedTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta\n      name="twitter:description"\n      content="${escapedDesc}"\n    />`
  );
  html = html.replace(
    /<noscript>[\s\S]*?<\/noscript>/i,
    `<noscript>
      <main style="max-width:720px;margin:2rem auto;padding:1.5rem;font-family:sans-serif;line-height:1.6;">
        <h1>Page Not Found — M R S Charity Foundation</h1>
        <p>The page you requested could not be found.</p>
        <p><a href="${SITE_URL}/">Return to M R S Charity Foundation Homepage</a></p>
      </main>
    </noscript>`
  );
  return html;
}

function syncStaticRootPlugin(): Plugin {
  return {
    name: 'sync-static-root',
    apply: 'build',
    closeBundle() {
      if (!fs.existsSync(distDir)) return;

      const distIndex = path.join(distDir, 'index.html');
      if (fs.existsSync(distIndex)) {
        const baseHtml = fs.readFileSync(distIndex, 'utf-8');

        for (const route of INNER_ROUTE_SPECS) {
          const routeDir = path.join(distDir, route.slug);
          fs.mkdirSync(routeDir, { recursive: true });
          fs.writeFileSync(path.join(routeDir, 'index.html'), buildRouteHtml(baseHtml, route), 'utf-8');
        }

        fs.writeFileSync(path.join(distDir, '404.html'), build404Html(baseHtml), 'utf-8');
      }

      fs.writeFileSync(path.join(distDir, '.nojekyll'), '');

      const rootAssetsDir = path.join(rootDir, 'assets');
      if (fs.existsSync(rootAssetsDir)) {
        fs.rmSync(rootAssetsDir, { recursive: true, force: true });
      }
      for (const route of INNER_ROUTE_SPECS) {
        const staleRouteDir = path.join(rootDir, route.slug);
        if (fs.existsSync(staleRouteDir)) {
          fs.rmSync(staleRouteDir, { recursive: true, force: true });
        }
      }

      for (const entry of fs.readdirSync(distDir, { withFileTypes: true })) {
        const srcPath = path.join(distDir, entry.name);
        const destPath = path.join(rootDir, entry.name);
        if (entry.isDirectory()) {
          fs.cpSync(srcPath, destPath, { recursive: true });
        } else {
          fs.copyFileSync(srcPath, destPath);
        }
      }
    },
  };
}

export default defineConfig(() => {
  return {
    root: srcDir,
    publicDir,
    base: './',
    plugins: [react(), tailwindcss(), syncStaticRootPlugin()],
    resolve: {
      alias: {
        '@': rootDir,
      },
    },
    build: {
      outDir: distDir,
      emptyOutDir: true,
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/scheduler/')
            ) {
              return 'react-vendor';
            }
          },
          assetFileNames: 'assets/[hash][extname]',
          chunkFileNames: 'assets/[hash].js',
          entryFileNames: 'assets/[hash].js',
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
