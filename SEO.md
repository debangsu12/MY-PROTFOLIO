# SEO Guide

This file documents where search-visibility metadata lives in this project and how to keep it up to date.

## Where Metadata Lives
- **Title, description, canonical URL, Open Graph, Twitter cards, and `theme-color`**: `index.html` inside `<head>`.
- **Structured data (JSON-LD `Person` and `WebSite`)**: `index.html` inside `<script type="application/ld+json">`.
- **Crawler-readable fallback text (before JavaScript runs)**: `index.html` inside `<div id="root"><main>...</main></div>`.
- **Light edition canonical tag**: `public/lite.html` points its `<link rel="canonical">` to `https://debangsu-portfolio.web.app/` so search engines treat the home page as the primary URL.
- **Sitemap**: `public/sitemap.xml` (lists only `https://debangsu-portfolio.web.app/`).
- **Robots instructions**: `public/robots.txt` (allows all crawlers and links to `sitemap.xml`).
- **Plain-text summary for AI crawlers**: `public/llms.txt`.
- **Google Search Console verification**: `public/google2ef401b010eb43a5.html` (do not rename, edit, or delete).
- **Social share image**: `public/og-image.jpg` (1200×630).

## Maintenance Rules
- **Update `<lastmod>` in `public/sitemap.xml`** to the current date in `YYYY-MM-DD` format whenever you change site content and rebuild/deploy.
- Keep metadata accurate and based only on facts published on the site.
- **Privacy (minor)**: Never add a home address, phone number, email address, age, birth date, or school name to `<meta>` tags, Open Graph/Twitter tags, or JSON-LD. Keep location at city level only (`Jamshedpur`, `Jharkhand`, `IN`).
- Add profile links to `sameAs` in JSON-LD only if those personal profile links are actually displayed on the site.
