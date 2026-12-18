/**
 * Optional CLI helper script to authorize a Firebase Auth user as an Admin
 * using a downloaded Firebase Service Account JSON (run locally, NEVER deploy this file).
 *
 * Usage:
 *   npm i -D firebase-admin   (or run in a separate temp folder)
 *   GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json node scripts/grant-admin.mjs <ADMIN_UID> <ADMIN_EMAIL>
 *
 * Alternative (No script / Spark Plan Console method):
 *   1. In Firebase Console -> Authentication -> Users, create your admin user and copy the User UID.
 *   2. In Firebase Console -> Firestore Database -> Start collection "admins".
 *   3. Create document with Document ID = <ADMIN_UID>, fields: { email: "<ADMIN_EMAIL>", role: "admin" }.
 */
import { readFileSync } from 'node:fs';

const [uid, email] = process.argv.slice(2);

if (!uid || !email) {
  console.error('Usage: node scripts/grant-admin.mjs <FIREBASE_AUTH_UID> <ADMIN_EMAIL>');
  process.exit(1);
}

const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!credPath) {
  console.error('Missing GOOGLE_APPLICATION_CREDENTIALS env var pointing to your serviceAccountKey.json');
  process.exit(1);
}

async function main() {
  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getAuth } = await import('firebase-admin/auth');
  const { getFirestore, FieldValue } = await import('firebase-admin/firestore');

  const serviceAccount = JSON.parse(readFileSync(credPath, 'utf8'));
  initializeApp({ credential: cert(serviceAccount) });

  await getAuth().setCustomUserClaims(uid, { admin: true });
  await getFirestore().collection('admins').doc(uid).set(
    {
      email,
      role: 'admin',
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  console.log(`Granted admin claim and created admins/${uid} for ${email}.`);
}

main().catch((err) => {
  console.error('Failed to grant admin privileges:', err);
  process.exit(1);
});
