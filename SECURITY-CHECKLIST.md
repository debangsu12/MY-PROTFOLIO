# Security & Maintenance Checklist

Use this checklist for routine security-only care of **https://debangsu-portfolio.web.app** (Firebase project: `debangsu-portfolio`).

---

## Monthly (about 15 minutes)
- [ ] Review open Dependabot pull requests (accept patch/security updates only).
- [ ] Run `npm audit` and `npm outdated`.
- [ ] Apply security fixes that do **not** change a major version.
- [ ] Run `npx tsc --noEmit` and `npm run build` and make sure both pass.
- [ ] Open the live site and check quality levels: High, Medium (default), Low, and Very low (`/lite.html`).
- [ ] Note date completed: `____-__-__`

---

## Every 3 Months (Quarterly)
- [ ] Check dependency vulnerabilities and outdated packages.
- [ ] Check whether the Node.js version in `.nvmrc` and `package.json` (`engines`) is still supported.
- [ ] Check security headers and CSP in `firebase.json` against what the site actually loads (Google Fonts, YouTube, Instagram).
- [ ] Click through third-party video/reel links to confirm they still work and are still needed.
- [ ] Scan code and Git history for accidental secrets, tokens, phone numbers, or street addresses.
- [ ] Run Lighthouse **Performance** and **Best Practices** checks in Chrome DevTools.
- [ ] Update `LAST_UPDATED` only if site content or config changed.
- [ ] Note date completed: `____-__-__`

---

## Yearly Renewal
- [ ] Plan and test major upgrades **one at a time** (React, Vite, TypeScript, Three.js, GSAP, Node.js LTS) with a backup/rollback plan.
- [ ] Re-check facts across `src/data/portfolioContent.ts`, `src/components/LiteSections.tsx`, `src/components/FaqThinkingFinale.tsx`, `src/components/AcademicJourneyExperience.tsx`, `public/lite.html`, `public/llms.txt`, and `index.html` (class, year, school, stream, tools).
- [ ] Review publicly visible personal details (name, photo, school, city, email) and decide what to keep or remove.
- [ ] Check Google account, Firebase Hosting, Search Console, and GitHub: 2-step verification ON, recovery phone/email up to date, billing/quota healthy.
- [ ] Test the site on a low-end phone profile (CPU slowdown + Slow 3G/4G) and confirm `/404.html` works for unknown paths.
- [ ] Note date completed: `____-__-__`

---

## Five-Year View
- **2027:** Finish initial security hardening, set up monthly checks, update class label if needed.
- **2028:** First major upgrades (React, Vite, Node LTS). Review CSP and embeds.
- **2029:** Check Firebase, Google Fonts, and video embed terms/status.
- **2030:** Full accessibility and privacy review.
- **2031:** Full audit—keep, rebuild, or retire. Transfer account ownership to Debangsu once he turns 18.

---

## Backup, Rollback & Monitoring
- **ZIP backup (without `node_modules`):** Copy the project folder, delete `node_modules` and `dist` inside the copy, compress it to a `.zip`, and store it outside GitHub before major updates.
- **Firebase rollback:** Open **Firebase Console → Hosting → Release history**, click the menu (`⋮`) on the last working release, and click **Roll back**.
- **Uptime check:** Open https://debangsu-portfolio.web.app monthly (or add it to a free uptime monitor).
- **Annual PageSpeed Insights:** Run https://pagespeed.web.dev (Mobile & Desktop). Normal target scores: Performance **85–100**, Accessibility **90–100**, Best Practices **95–100**, SEO **90–100**, CLS **< 0.1**.

## What this site deliberately does not have
- **No server, no database, no cookies, no login, and no tracking.**
- Because everything is static files served over HTTPS, there is no stored user data, no authentication surface to attack, and no running backend that can break when left alone.
