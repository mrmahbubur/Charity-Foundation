# M R S Charity Foundation – Complete SEO & Search Growth Guide

Site: https://mrmahbubur.github.io/Charity-Foundation/
Stack: React + Vite single-page app, deployed to GitHub Pages by `.github/workflows/deploy.yml`

---

## PART 1 – What was wrong (audit)

| # | Problem | Why it hurts | Status |
|---|---------|--------------|--------|
| 1 | `sitemap.xml` used relative URLs (`./donate`) | Google rejects it; no pages discovered | Fixed |
| 2 | `og:image`, JSON-LD `logo` were `./logo.png` | Broken social previews, invalid schema | Fixed |
| 3 | No `<link rel="canonical">` in the HTML | Duplicate-URL confusion | Fixed |
| 4 | `/donate`, `/transparency`, `/terms`, `/privacy-policy` did not exist as real files. GitHub Pages answered them with **HTTP 404** (the SPA fallback). | Google does not index pages that return 404, even if JavaScript renders content | Fixed (build now writes a real `index.html` per route) |
| 5 | Every route sent identical HTML (same title/description) until JS ran | Weak/duplicate snippets | Fixed (unique title, description, canonical, h1 per route in static HTML) |
| 6 | `robots.txt` had no `Sitemap:` line | Slower discovery | Fixed (see the limit in 2.4) |
| 7 | Social image was a square logo | Poor previews on WhatsApp/Facebook/X | Fixed (1200×630 `og-image.jpg`) |
| 8 | Analytics tag loaded `gtm.js?id=GTM-…` but configured a `G-…` ID (mismatch) | GA4 may record nothing | Fixed: now loads `gtag/js?id=G-MHD3ZBFGMP`. If you actually use Tag Manager, tell me and revert this one line. |
| 9 | JSON-LD thin, no `url`, no `WebSite` node | Weak entity signals | Fixed |
| 10 | 404 page had no `noindex` | Junk in index | Fixed |
| 11 | No `<noscript>` text/links | Non-JS crawlers see nothing | Fixed |

---

## PART 2 – Apply the code changes

### 2.1 Copy the files
Unzip `seo-patch-files.zip` over your project folder (same paths, overwrite):

```
src/index.html        src/App.tsx          vite.config.ts
public/robots.txt     public/sitemap.xml   public/og-image.jpg
robots.txt            sitemap.xml          og-image.jpg
```

### 2.2 Deploy
```bash
npm install --include=dev
npm run lint
npm run build
git add .
git commit -m "SEO: absolute URLs, canonical, per-route pages, sitemap, OG image"
git push origin main
```
GitHub → **Actions** tab → wait for the green check.

### 2.3 Verify the live site (after deploy)
Open each in a browser; all must load (not a 404 page):

- https://mrmahbubur.github.io/Charity-Foundation/donate/
- https://mrmahbubur.github.io/Charity-Foundation/transparency/
- https://mrmahbubur.github.io/Charity-Foundation/terms/
- https://mrmahbubur.github.io/Charity-Foundation/privacy-policy/
- https://mrmahbubur.github.io/Charity-Foundation/sitemap.xml

Right-click → View Page Source on `/donate/`: you must see the title "How Free Giving Works | M R S Charity Foundation" and a canonical ending in `/donate/`.

Test tools:
- Rich results: https://search.google.com/test/rich-results (enter the home URL)
- Social preview: https://developers.facebook.com/tools/debug/
- Speed: https://pagespeed.web.dev/

### 2.4 Important GitHub Pages limitation
Google only reads `robots.txt` at the **root of the host** (`https://mrmahbubur.github.io/robots.txt`). Yours lives under `/Charity-Foundation/`, so Google **ignores it** (that is harmless: no robots file means "crawl everything"). Therefore:

- **Always submit the sitemap manually in Search Console** (Part 3).
- Best long-term fix: buy a custom domain (see Part 6). Then robots.txt, sitemap and canonical all work at the root.

---

## PART 3 – Google Search Console (step by step)

1. Go to https://search.google.com/search-console and sign in.
2. **Add property → URL prefix** → enter exactly `https://mrmahbubur.github.io/Charity-Foundation/`
3. Verify with **HTML tag**: copy the `<meta name="google-site-verification" content="…">` line, paste it in `src/index.html` where the comment placeholder is, rebuild and push, then click **Verify**.
4. Left menu **Sitemaps** → enter `sitemap.xml` → **Submit**. Status should become "Success" with 5 URLs.
5. **URL Inspection** → paste each of the 5 URLs → **Request indexing**. (Limit ~10/day.)
6. Check back after 3–7 days: **Pages** report should show them as "Indexed". If "Discovered – currently not indexed", it is normal for new sites; keep improving content (Part 5).
7. Set up **Bing Webmaster Tools** (https://www.bing.com/webmasters): choose "Import from Google Search Console". This also feeds DuckDuckGo, Yahoo and Ecosia.

Optional: Link GA4 (`G-MHD3ZBFGMP`) to Search Console inside GA4 → Admin → Product links.

---

## PART 4 – AI-suggested on-page improvements (content & structure)

### 4.1 Title and description formulas (already applied per page)
- Title: 50–60 characters, main keyword first, brand last.
- Description: 140–155 characters, include a benefit and a call to action.

Suggested upgrade for the home page (edit `site.config.ts` → `pageRoutes.home` and `src/index.html`):

- Title: `Free Online Giving for Healthcare & Education | M R S Charity Foundation`
- Description: `Support healthcare, education and relief at zero cost to you. Join M R S Charity Foundation's Phase 1 online fund-collection and see how reserves are planned.`

### 4.2 Heading structure
One `<h1>` per page that contains your main phrase (e.g. "Support Education, Healthcare & Relief at No Cost"). Use `<h2>` for each section (Programs, How It Works, Transparency, FAQ). Check in `Hero.tsx` that the hero headline is an `h1`.

### 4.3 Images
- Every file in `/images` needs descriptive `alt` text, e.g. `alt="Children reading books in a rural classroom"`, and `width`/`height` attributes to avoid layout shift.
- Add `loading="lazy"` to all images below the hero.
- Compress the big JPGs (each is 100–220 KB; target under 100 KB) using https://squoosh.app and convert to WebP.
- Rename generic files to keywords: `clean-water.jpg` → `clean-drinking-water-station.jpg`.

### 4.4 Keywords to target (honest, low-competition, long-tail)
Because you are early-stage, avoid broad terms like "charity" (impossible to rank). Aim for:
- "free way to donate online without paying"
- "how to support charity without spending money"
- "zero cost charity giving"
- "online charity fund collection Bangladesh" (if relevant to your real focus)
- "scholarship support rural students", "primary healthcare outreach", "safe drinking water stations" (one page each when programs become real)

Use each phrase naturally in a heading plus 1–2 paragraphs; do not repeat it unnaturally.

### 4.5 Content pages to add (biggest ranking lever)
Search engines rank pages with real, useful text. Your site currently has about 5 thin pages. Add these as new routes (I can build them for you):

1. `/about/` – who runs it, name, photo, background, why you started it.
2. `/programs/` plus one page per program (education, healthcare, water, relief, vocational, volunteer).
3. `/blog/` with 2 articles per month, for example:
   - "How zero-cost giving through sponsor visits works (and where the money comes from)"
   - "Where our reserve goes: planned allocation explained"
   - "How to spot a trustworthy charity before you give"
4. `/contact/` with a real email, form, and (when available) address.
5. `/impact-updates/` – dated progress reports (even small ones).

Each article: 800–1,500 words, one clear question answered, internal links to `/donate/` and `/transparency/`.

### 4.6 Internal linking
Convert the hash links (`#/donate`, `#home`) in `Navbar.tsx` and `Footer.tsx` into real links (`<a href="./donate/">`). Crawlers follow real URLs far better than `#` fragments.

### 4.7 Structured data to add later
- `Article` schema on blog posts.
- `BreadcrumbList` on inner pages.
- `ContactPoint` inside the NGO schema once you have a public phone/email policy.
- Add `sameAs` with your social profile URLs inside the NGO node as soon as they exist.
(FAQ rich results are now limited by Google to government/health sites, so do not rely on FAQ schema.)

---

## PART 5 – Trust (E-E-A-T): the most important section for a charity

Charity/donation sites fall under Google's "Your Money or Your Life" category, which is judged strictly. Please act on these:

1. **Be explicit about who is behind it.** Add real names, a photo or two, and a short bio of the person(s) running M R S.
2. **Registration.** The site says "Pre-Registration". Register the organization in your country (Bangladesh: NGO Affairs Bureau / Joint Stock Companies / Social Welfare Dept., depending on structure) and publish the registration number. This is the single strongest trust signal.
3. **Explain the money model honestly.** The site relies on visitors clicking sponsor/ad links (`uplcm.com/...`). Say plainly, on the donate page, that revenue comes from advertising networks and what percentage is used for programs. Claims like "88% allocation" need a basis; publish how it is calculated.
4. **Check that counters and notifications are real.** If "New supporter joined from …" messages or the supporter count are simulated rather than actual events, remove or label them. Fake social proof can get a site flagged as deceptive by Google Safe Browsing and by ad networks.
5. **Check the ad-network rules.** Many ad networks forbid language that encourages users to click ads ("click Support Now to help the charity"). Review your network's policy to avoid account termination and spam classification.
6. **Real contact details.** Keep a working email on your own domain (`contact@mrscharity.org` only helps if that domain exists and receives mail).
7. **Publish proof.** Photos, receipts, partner letters, and dated updates once programs run.
8. **HTTPS and security** are already in place on GitHub Pages.

---

## PART 6 – Level up beyond GitHub Pages

1. **Custom domain** (~$10–15/year, e.g. `mrscharity.org`). On GitHub: repo → Settings → Pages → Custom domain; add DNS `CNAME` to `mrmahbubur.github.io`; enable "Enforce HTTPS". Then change `SITE_URL`/`BASE` in `vite.config.ts` and the URLs in `src/index.html`, `robots.txt`, `sitemap.xml` to the new domain, add the new domain in Search Console, and use **Change of address**. A root domain makes `robots.txt` work correctly and looks far more credible.
2. **Google Business Profile**: not for online-only orgs without a location. Skip until you have an address.
3. **Free nonprofit programs** (when registered): Google for Nonprofits (Ad Grants: $10,000/month of free search ads), Microsoft for Nonprofits, TechSoup, Canva for Nonprofits.
4. **Directory listings** (free backlinks): GuideStar/Candid, Charity Navigator (if eligible), Idealist, local NGO directories, Crunchbase.

---

## PART 7 – Off-page growth plan (backlinks and traffic)

Backlinks from real sites are what move rankings. Do these weekly:

- **Social profiles**: create Facebook page, LinkedIn page, Instagram, YouTube using the same name and logo; add them to `socialLinks` in `site.config.ts` and to `sameAs` in the schema.
- **Share each new article** on those profiles and in relevant Facebook/Reddit/Quora communities (answer questions honestly, link only when useful).
- **Guest posts and partnerships**: contact local bloggers, university clubs, NGOs, and news sites to cover your story.
- **Press**: write one short press release when you launch field operations.
- **Quora/Medium**: republish summaries with a link to the original (set canonical to your site on Medium).
- Never buy backlinks or use link farms; it risks a penalty.

---

## PART 8 – Technical performance checklist

- Reduce JS size: the `assets/*.js` bundles in the committed root are about 585 KB each (old builds). The new build is about 340 KB; remove stale `assets/` files from the repo so they are not served.
- Lazy-load heavy components (`BrainControlConsole.tsx` is about 51 KB and is an owner console; load it only on the vault route with `React.lazy`).
- Self-host or reduce Google Fonts (Inter and Playfair) to 2–3 weights, add `font-display: swap` (already in URL).
- Aim for Core Web Vitals: LCP under 2.5 s, CLS under 0.1, INP under 200 ms.
- Test on mobile first; most of your audience uses phones.
- Server-side rendering is the long-term answer for a React site. When you grow, consider moving to Astro or Next.js (static export) so every page ships real HTML content.

---

## PART 9 – 90-day action calendar

**Week 1**: deploy patch, verify pages, Search Console and Bing setup, request indexing, create social profiles.
**Week 2**: add About, Contact, Programs pages; fix alt text and compress images; convert hash links to real links.
**Week 3–4**: publish 2 articles; remove or label any simulated counters; publish money-model explanation.
**Month 2**: register the organization; buy custom domain and migrate; publish 4 more articles; list on 5 directories.
**Month 3**: first impact update with photos; outreach to 20 sites for mentions; review Search Console queries and rewrite titles/descriptions for pages that get impressions but few clicks.

Track monthly: impressions, clicks, average position (Search Console), users and engagement (GA4), indexed pages, and number of referring domains.

---

## PART 10 – Quick reference

- Sitemap URL: `https://mrmahbubur.github.io/Charity-Foundation/sitemap.xml`
- Canonical format: trailing slash, e.g. `/donate/`
- Share image: `/og-image.jpg` (1200×630)
- Update `lastmod` in `sitemap.xml` whenever content changes.
- Never claim rankings are guaranteed; results typically take 2–6 months for a new site.
