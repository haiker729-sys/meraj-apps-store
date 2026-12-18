import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import type { ContactMessage } from '../types/app';

export interface CreateContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export async function submitContactMessage(payload: CreateContactPayload): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Contact form backend requires Firebase configuration in .env.local.'
    );
  }

  const name = payload.name.trim();
  const email = payload.email.trim();
  const subject = payload.subject.trim();
  const message = payload.message.trim();

  if (name.length < 2 || name.length > 100) {
    throw new Error('Name must be between 2 and 100 characters.');
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new Error('Please provide a valid email address.');
  }
  if (subject.length < 3 || subject.length > 200) {
    throw new Error('Subject must be between 3 and 200 characters.');
  }
  if (message.length < 10 || message.length > 3000) {
    throw new Error('Message must be between 10 and 3000 characters.');
  }

  await addDoc(collection(db, 'contactMessages'), {
    name,
    email,
    subject,
    message,
    status: 'new',
    createdAt: serverTimestamp(),
  });
}

export async function fetchContactMessagesAdmin(): Promise<ContactMessage[]> {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      name: String(data.name || ''),
      email: String(data.email || ''),
      subject: String(data.subject || ''),
      message: String(data.message || ''),
      status: (data.status as ContactMessage['status']) || 'new',
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
    };
  });
}

export async function updateContactMessageStatus(
  id: string,
  status: ContactMessage['status']
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  await updateDoc(doc(db, 'contactMessages', id), { status });
}

export async function deleteContactMessage(id: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  await deleteDoc(doc(db, 'contactMessages', id));
}
