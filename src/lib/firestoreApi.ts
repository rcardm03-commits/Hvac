import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ClosedPeriod, Meter, Reading } from '@/types';

const householdRef = (householdId: string) => doc(db, 'households', householdId);
const metersRef = (householdId: string) => collection(db, 'households', householdId, 'meters');
const meterRef = (householdId: string, meterId: string) =>
  doc(db, 'households', householdId, 'meters', meterId);
const readingsRef = (householdId: string, meterId: string) =>
  collection(db, 'households', householdId, 'meters', meterId, 'readings');
const readingRef = (householdId: string, meterId: string, readingId: string) =>
  doc(db, 'households', householdId, 'meters', meterId, 'readings', readingId);
const periodsRef = (householdId: string, meterId: string) =>
  collection(db, 'households', householdId, 'meters', meterId, 'periods');

export async function ensureHousehold(householdId: string): Promise<void> {
  await setDoc(householdRef(householdId), { createdAt: new Date().toISOString() }, { merge: true });
}

export function subscribeMeters(
  householdId: string,
  onData: (meters: Meter[]) => void,
  onError?: (err: unknown) => void
): () => void {
  return onSnapshot(
    metersRef(householdId),
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Meter, 'id'>) }))),
    onError
  );
}

export async function addMeter(householdId: string, meter: Omit<Meter, 'id' | 'createdAt'>): Promise<string> {
  const ref = await addDoc(metersRef(householdId), { ...meter, createdAt: new Date().toISOString() });
  return ref.id;
}

export async function updateMeter(
  householdId: string,
  meterId: string,
  partial: Partial<Omit<Meter, 'id' | 'createdAt'>>
): Promise<void> {
  await updateDoc(meterRef(householdId, meterId), partial);
}

export async function deleteMeter(householdId: string, meterId: string): Promise<void> {
  await deleteDoc(meterRef(householdId, meterId));
}

export function subscribeReadings(
  householdId: string,
  meterId: string,
  onData: (readings: Reading[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(readingsRef(householdId, meterId), orderBy('date', 'asc'));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Reading, 'id'>) }))),
    onError
  );
}

export async function addReading(
  householdId: string,
  meterId: string,
  reading: Omit<Reading, 'id' | 'createdAt' | 'meterId'>
): Promise<string> {
  const ref = await addDoc(readingsRef(householdId, meterId), {
    ...reading,
    meterId,
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function updateReading(
  householdId: string,
  meterId: string,
  readingId: string,
  partial: Partial<Pick<Reading, 'date' | 'reading' | 'deltaKwh'>>
): Promise<void> {
  await updateDoc(readingRef(householdId, meterId, readingId), partial);
}

export async function deleteReading(householdId: string, meterId: string, readingId: string): Promise<void> {
  await deleteDoc(readingRef(householdId, meterId, readingId));
}

export function subscribeClosedPeriods(
  householdId: string,
  meterId: string,
  onData: (periods: ClosedPeriod[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(periodsRef(householdId, meterId), orderBy('periodStart', 'desc'));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClosedPeriod, 'id'>) }))),
    onError
  );
}

export async function addClosedPeriod(
  householdId: string,
  meterId: string,
  period: Omit<ClosedPeriod, 'id' | 'createdAt' | 'meterId'>
): Promise<string> {
  const ref = await addDoc(periodsRef(householdId, meterId), {
    ...period,
    meterId,
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}
