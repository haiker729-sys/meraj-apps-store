# MERAJ APPS STORE

**Tagline:** *All My Apps, One Place.*

A modern, responsive Android application marketplace built with **React**, **TypeScript**, **Tailwind CSS**, and **Firebase** (Authentication, Cloud Firestore, Firebase Storage, and Firebase Hosting).

---

## Key Features

- **Public Storefront**:
  - Hero showcase with search bar, live store counters, Featured Apps, Latest Uploaded Apps, Popular Apps, Recently Updated Apps, and Category Grid.
  - Full catalog (`/apps`) with real-time search, category filtering, sorting, and pagination.
  - Dedicated Category pages (`/categories/:categorySlug`), Latest Releases (`/latest`), About Us (`/about`), Contact (`/contact` saved to Firestore), Privacy Policy (`/privacy-policy`), Terms & Conditions (`/terms`), and custom 404 page.
  - Dedicated App Details pages (`/apps/:slug`) with screenshots gallery & lightbox, release notes ("What's New"), SHA-256 checksum, dynamic SEO meta tags & `SoftwareApplication` JSON-LD schema, related apps, download counter, pre-download confirmation modal, and post-download Android APK installation guide.
  - Dark Navy & Blue theme + Light Mode toggle.

- **Protected Admin Dashboard (`/admin`)**:
  - Protected by Firebase Authentication + verified Admin privileges (`admins/{uid}` Firestore document or `admin: true` custom claim).
  - Add, edit, publish/unpublish, feature/unfeature, and delete Android applications.
  - Upload validated `.apk` packages (checks `.apk` extension, ZIP `PK\x03\x04` header, `AndroidManifest.xml` presence, max size limit, and SHA-256 hash) or manage verified HTTPS release links.
  - Upload app logos and multiple screenshots with progress indicators and automatic Storage cleanup when assets are replaced or apps are deleted.
  - Update APK versions without changing the app's permanent `/apps/:slug` URL.
  - Optional **Private GitHub Release Tracking** stored exclusively in admin-only Firestore (`appGitHub/{appId}`) — never readable by public visitors.
  - Contact Messages inbox and download statistics chart.

---

## Quick Start

1. **Install dependencies** (using `pnpm`):
   ```bash
   pnpm install
   ```

2. **Configure Firebase environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Firebase Web App credentials in `.env.local`. See [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) for step-by-step Firebase setup, security rules deployment, and admin provisioning.

3. **Run development server**:
   ```bash
   pnpm dev
   ```

4. **Run TypeScript check, unit tests & production build**:
   ```bash
   pnpm typecheck
   pnpm test
   pnpm build
   ```

---

## Project Structure

```text
meraj-apps-store/
├── firebase.json            # Hosting rewrites, cache headers, Firestore/Storage/Emulators config
├── firestore.rules          # Strict Firestore security rules
├── firestore.indexes.json   # Composite indexes for catalog & category queries
├── storage.rules            # Strict Storage rules (file type & size limits, admin-only writes)
├── scripts/
│   └── grant-admin.mjs      # Optional Admin SDK CLI script to set admin claims & docs
├── public/                  # favicon.svg, robots.txt, manifest.webmanifest
└── src/
    ├── config/              # Constants & safe Firebase SDK initialization
    ├── context/             # AuthContext, ThemeContext, ToastContext
    ├── services/            # appsService, storageService, githubService, contactService
    ├── utils/               # apkValidator, formatters, seo
    ├── components/          # Layout, App cards, Download/Install modals, Admin components
    └── pages/               # Public pages & Admin Console pages
```
