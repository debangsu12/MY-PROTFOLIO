# Website Handover Guide

This guide is written in plain language for anyone looking after Debangsu Chakraborty's portfolio website. It contains **no passwords, recovery codes, or secrets**.

---

## 1. What this website is and where it lives
- **Website address:** https://debangsu-portfolio.web.app
- **Hosting service:** Firebase Hosting (Google Cloud)
- **Firebase project ID:** `debangsu-portfolio`
- **Source code:** https://github.com/debangsu12/MY-PROTFOLIO
- **Type of site:** Static portfolio website only. There is no login, no database, no server, and no paid API keys.
- **Four quality modes:** Visitors start on **Medium** (or **Low** if their device prefers reduced motion). They can switch to **High**, **Medium**, **Low**, or **Very low** (`/lite.html`) using the Quality selector in the header or footer.

---

## 2. Accounts involved
Only account names and purposes are listed here—never store passwords in this file.

- **Google Account (owner of Firebase & Search Console):** Controls hosting (`debangsu-portfolio`), deployments, and Google Search Console verification (`google2ef401b010eb43a5.html`).
- **GitHub Account (owner of `debangsu12/MY-PROTFOLIO`):** Stores the website source code and runs automatic Dependabot and build checks.

**Important:** Always keep **2-step verification (2FA)** turned ON and recovery email/phone numbers up to date on both accounts.

---

## 3. How to publish a security update (Windows)
1. Install **Node.js 22 LTS** from https://nodejs.org (if not already installed).
2. Download or open the project folder on your computer.
3. Click the folder's address bar in File Explorer, type `cmd`, and press **Enter** to open Command Prompt in that folder.
4. Run these commands one at a time:
   ```cmd
   npm install --legacy-peer-deps
   npm run build
   firebase login
   firebase deploy --only hosting
   ```
   *(If `firebase` is not installed yet, run `npm install -g firebase-tools` once first.)*

---

## 4. How to check the site after publishing
1. Open https://debangsu-portfolio.web.app — confirm it starts in **Medium**, the DC logo shows next to the name, and the footer says `Last updated: December 2026`.
2. Open https://debangsu-portfolio.web.app/?quality=low — confirm it loads with no animations and shows video links only.
3. Open https://debangsu-portfolio.web.app/?quality=verylow — confirm it opens `/lite.html`.
4. Open https://debangsu-portfolio.web.app/lite.html directly — confirm it loads quickly and the **Full version** link opens `/?quality=medium`.
5. Open a made-up address like https://debangsu-portfolio.web.app/abc — confirm the friendly **404** page appears with links back to `/` and `/lite.html`.
6. Open `/llms.txt`, `/robots.txt`, `/sitemap.xml`, and `/google2ef401b010eb43a5.html` — confirm all four load without errors.

---

## 5. How to change "Last updated" and year-dependent text
- **"Last updated" line (main site):** Change the single line `export const LAST_UPDATED = 'December 2026';` at the top of `src/data/portfolioContent.ts`.
- **"Last updated" line (light page):** Update the matching `Last updated: December 2026` line near the bottom of `public/lite.html`.
- **Class / year / exam text:** Search the project for `2026–27` and `as of 2026` to update every copy together:
  - `src/data/portfolioContent.ts`
  - `src/components/AcademicJourneyExperience.tsx`
  - `src/components/LiteSections.tsx`
  - `src/components/FaqThinkingFinale.tsx`
  - `src/components/StoryPlates.tsx`
  - `index.html`
  - `public/lite.html`
  - `public/llms.txt`

---

## 6. Backups & rollback
- **Backup location:** [my backup location]

### How to make a ZIP backup (without `node_modules`)
1. Copy the project folder to a temporary folder (for example, `portfolio-backup-2026-12`).
2. Delete the `node_modules` folder and `dist` folder inside the copy (they are huge and can always be rebuilt from `package.json` and `package-lock.json`).
3. Right-click the copied folder → **Compress to ZIP file** (Windows 11) or **Send to → Compressed (zipped) folder** (Windows 10).
4. Save that ZIP file somewhere safe outside GitHub (an external drive or private cloud folder). Keep at least one older copy before any major update.

### How to restore an old live version (Firebase Rollback)
Firebase Hosting keeps previous deployed versions automatically. If an update breaks the live site:
1. Sign in to the Firebase Console and open project **`debangsu-portfolio`**.
2. Go to **Hosting** → **Release history**.
3. Find the last working release, click the menu icon (`⋮`) on that row, and choose **Roll back**.
4. Open https://debangsu-portfolio.web.app and refresh to confirm the previous version is live again.

---

## 7. Checking uptime & running PageSpeed Insights
- **Quick uptime check:** Open https://debangsu-portfolio.web.app in a private browser window once a month. Optionally, add the URL to a free uptime monitor (for example, UptimeRobot) to email you if the site stops responding.
- **Once a year — Google PageSpeed Insights:**
  1. Go to https://pagespeed.web.dev and paste `https://debangsu-portfolio.web.app`.
  2. Run both **Mobile** and **Desktop** checks.
  3. **What scores are normal for this site:** Performance **85–100**, Accessibility **90–100**, Best Practices **95–100**, SEO **90–100**, and Cumulative Layout Shift (CLS) **under 0.1**.

---

## 8. What this site deliberately does not have
- **No server:** Nothing runs continuously that can be hacked or crash overnight.
- **No database:** There is no stored visitor data that can leak.
- **No cookies:** No session tokens or consent banners are needed.
- **No login:** There are no user accounts or passwords on the site to steal.
- **No tracking:** No analytics, ad pixels, or third-party trackers.

Because the site is just static HTML, CSS, JavaScript, and images served over HTTPS, it has almost no moving parts to break and is very safe to leave alone with occasional security-only package updates.

---

## 9. Privacy — what personal details are public
Currently visible on the live website:
- Name (`Debangsu Chakraborty` / alternate spelling `Debangshu Chakraborty`)
- City, state, country (`Jamshedpur, Jharkhand, India`)
- School name (`Valley View School`) and class/stream (`Class 11, 2026–27`, `PCMC`)
- Contact email (`debangsuchakraborty382@gmail.com`)
- Portrait photo (`portrait-halo-*.webp` and `og-image.jpg`)

**Not** published anywhere: home street address, PIN code, phone number, WhatsApp number, or passwords.

To remove any public detail later, search the project for that exact text, edit or remove it in every matching file above, rebuild (`npm run build`), and redeploy (`firebase deploy --only hosting`).

---

## 10. Yearly checklist & if something breaks

### Yearly checklist
- [ ] Review and test major package updates one at a time (Node LTS, React, Vite, TypeScript, Three.js, GSAP) with a ZIP backup first.
- [ ] Run Google PageSpeed Insights (Mobile & Desktop) and confirm CLS is under 0.1.
- [ ] Verify every fact on the site, `llms.txt`, `lite.html`, and `index.html` JSON-LD is still accurate.
- [ ] Re-check what personal details should remain public.
- [ ] Confirm Google and GitHub 2-step verification and recovery details are current.
- [ ] Test on a slow phone / low-end profile and verify `/404.html`.

### If something breaks
- **Build fails:** Make sure Node.js 22 is installed, delete `node_modules`, and run `npm install --legacy-peer-deps` followed by `npm run build`.
- **Site looks broken after deploy:** Open **Firebase Console → Hosting → Release history**, and click **Roll back** on the previous working release.
- **Google Fonts or videos blocked after tightening CSP:** Keep `Content-Security-Policy-Report-Only` in `firebase.json` while testing in browser DevTools Console to see which domain was flagged before switching to enforcing `Content-Security-Policy`.
- **Lost Google Search Console verification:** Confirm `public/google2ef401b010eb43a5.html` still exists and was copied to `dist/` during build.
