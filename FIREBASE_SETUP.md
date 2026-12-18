# Firebase Setup, Deployment & Testing Guide

Follow these steps to configure Firebase Authentication, Cloud Firestore, Firebase Storage, and Firebase Hosting for **MERAJ APPS STORE**.

---

## 1. Create & Configure Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project (e.g., `meraj-apps-store`).
2. Add a **Web App** (`</>`) in Project Settings and copy the Firebase SDK config values.
3. Copy `.env.example` to `.env.local` and paste your values:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
   > **Security Note:** Firebase Web App config keys (`apiKey`, `projectId`, etc.) are public client identifiers—not secrets. Real access control is enforced server-side by `firestore.rules` and `storage.rules`. Never commit `.env.local` or any GitHub Personal Access Tokens / Service Account JSON files.

---

## 2. Enable Firebase Services

### A. Firebase Authentication
1. Open **Build → Authentication → Get started**.
2. Under **Sign-in method**, enable **Email/Password**.
3. Under **Users**, click **Add user** and create your Admin account (email + strong password).
4. Copy the generated **User UID**.

### B. Cloud Firestore
1. Open **Build → Firestore Database → Create database**.
2. Choose your closest region and start in **Production mode** (our `firestore.rules` handles permissions safely).
3. **Authorize your Admin UID**:
   - **Option 1 (Firebase Console — works on Free Spark plan):**
     1. In Firestore Data view, click **Start collection** and name it `admins`.
     2. Set **Document ID** to your exact Admin **User UID** copied from Authentication.
     3. Add fields: `email` (string) and `role` (string = `"admin"`), then click **Save**.
   - **Option 2 (Optional Admin SDK CLI script):**
     ```bash
     GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json node scripts/grant-admin.mjs <ADMIN_UID> <ADMIN_EMAIL>
     ```

### C. Firebase Storage
1. Open **Build → Storage → Get started**.
2. Start in **Production mode** and select the same region as Firestore.
3. Note: If you deploy `storage.rules` using cross-service `firestore.exists(...)`, Firebase automatically links Storage to Firestore; verify in Google Cloud IAM if prompted that the Cloud Storage service agent has Firestore read access, or use `scripts/grant-admin.mjs` custom claim `admin: true` which works without cross-service lookups.

---

## 3. Link Firebase CLI & Deploy Rules + Indexes

Install or use the Firebase CLI (`firebase` is already available in this environment):

```bash
firebase login
firebase use --add   # Select your project ID and give it alias "default"
```

Deploy Firestore Security Rules, Composite Indexes, and Storage Security Rules **before** uploading apps:

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

---

## 4. Build & Deploy to Firebase Hosting

1. Run verification checks locally:
   ```bash
   pnpm typecheck
   pnpm test
   pnpm build
   ```
2. Deploy the production `dist/` bundle and Hosting rules:
   ```bash
   firebase deploy --only hosting
   ```
3. Or deploy everything together:
   ```bash
   pnpm build && firebase deploy
   ```

Your site will be live at `https://<your-project-id>.web.app`.

---

## 5. Private GitHub Integration Notes

- Your Android source repositories remain private on GitHub.
- When adding or editing an app in `/admin`, you can optionally expand **Private GitHub Release Tracking** to store:
  - Private GitHub Repository URL
  - Repository Name
  - Build Information (branch, commit SHA, build variant)
  - APK Release Information & Tracked Version
- These fields are written only to `appGitHub/{appId}`, which is protected by `allow read, write: if isAdmin();` in `firestore.rules`. Public visitors can never query or read private repo URLs or build notes.
- Never paste GitHub Personal Access Tokens (PATs) into the frontend or Firestore. Public APK downloads come directly from Firebase Storage or a verified HTTPS release URL.

---

## 6. Testing Instructions

### Automated Unit & Component Tests
```bash
pnpm typecheck
pnpm test
```
Covers:
- Binary `.apk` validator (`PK\x03\x04` ZIP header check, `AndroidManifest.xml` Central Directory verification, file extension & max-size enforcement).
- Download URL sanitizer (blocks `#`, `javascript:`, unencrypted HTTP, placeholder URLs).
- Download Confirmation Modal, Post-Download Android Installation Guide Modal, and `AppDetailsPage` unavailable-link safety.

### Local Testing with Firebase Emulator Suite (Optional)
1. Set `VITE_USE_FIREBASE_EMULATORS=true` in `.env.local` (and use any valid project ID format in `.env.local`).
2. Start the Firebase Emulators:
   ```bash
   firebase emulators:start
   ```
3. In another terminal, run the frontend:
   ```bash
   pnpm dev
   ```
4. Open the Emulator UI at `http://127.0.0.1:4000` to create a test Auth user and `admins/{uid}` document locally.

### End-to-End Manual Checklist
1. Visit `/admin/login` and sign in with your authorized admin account (verify non-admin accounts are rejected).
2. Create an app at `/admin/apps/new`, upload an icon, screenshots, and a valid `.apk` file (verify invalid `.txt` renamed to `.apk` is blocked).
3. Publish the app and verify it appears on `/`, `/apps`, `/latest`, and `/categories/:category`.
4. Open `/apps/:slug`, click **Download APK**, confirm in the confirmation modal, verify the `.apk` file downloads, verify the Installation Guide modal opens, and refresh to confirm the download counter incremented.
5. Edit the app in `/admin`, upload a new `.apk` version, and confirm `/apps/:slug` URL stays identical while `version`, `size`, `whatsNew`, and `updatedAt` update.
6. Submit a message on `/contact` and verify it appears in `/admin/messages`.
