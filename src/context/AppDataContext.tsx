import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '@/lib/firestoreApi';
import { ClosedPeriod, Meter, Reading } from '@/types';

const STORAGE_KEY = 'cfe-consumo:householdId';

interface AppDataContextValue {
  householdId: string | null;
  loadingHousehold: boolean;
  joinHousehold: (id: string) => Promise<void>;
  leaveHousehold: () => Promise<void>;

  meters: Meter[];
  metersLoading: boolean;
  addMeter: (meter: Omit<Meter, 'id' | 'createdAt'>) => Promise<string>;
  updateMeter: (meterId: string, partial: Partial<Omit<Meter, 'id' | 'createdAt'>>) => Promise<void>;
  deleteMeter: (meterId: string) => Promise<void>;

  readingsByMeter: Record<string, Reading[]>;
  addReading: (meterId: string, reading: Omit<Reading, 'id' | 'createdAt' | 'meterId'>) => Promise<string>;
  updateReading: (
    meterId: string,
    readingId: string,
    partial: Partial<Pick<Reading, 'date' | 'reading' | 'deltaKwh'>>
  ) => Promise<void>;
  deleteReading: (meterId: string, readingId: string) => Promise<void>;

  periodsByMeter: Record<string, ClosedPeriod[]>;
  addClosedPeriod: (meterId: string, period: Omit<ClosedPeriod, 'id' | 'createdAt' | 'meterId'>) => Promise<string>;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [householdId, setHouseholdIdState] = useState<string | null>(null);
  const [loadingHousehold, setLoadingHousehold] = useState(true);

  const [meters, setMeters] = useState<Meter[]>([]);
  const [metersLoading, setMetersLoading] = useState(true);

  const [readingsByMeter, setReadingsByMeter] = useState<Record<string, Reading[]>>({});
  const [periodsByMeter, setPeriodsByMeter] = useState<Record<string, ClosedPeriod[]>>({});

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((id) => setHouseholdIdState(id))
      .finally(() => setLoadingHousehold(false));
  }, []);

  const joinHousehold = useCallback(async (id: string) => {
    await api.ensureHousehold(id);
    await AsyncStorage.setItem(STORAGE_KEY, id);
    setHouseholdIdState(id);
  }, []);

  const leaveHousehold = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setHouseholdIdState(null);
    setMeters([]);
    setReadingsByMeter({});
    setPeriodsByMeter({});
  }, []);

  useEffect(() => {
    if (!householdId) {
      setMeters([]);
      setMetersLoading(false);
      return;
    }
    setMetersLoading(true);
    const unsub = api.subscribeMeters(
      householdId,
      (data) => {
        setMeters(data);
        setMetersLoading(false);
      },
      () => setMetersLoading(false)
    );
    return unsub;
  }, [householdId]);

  useEffect(() => {
    if (!householdId || meters.length === 0) return;
    const unsubs = meters.map((m) =>
      api.subscribeReadings(householdId, m.id, (data) =>
        setReadingsByMeter((prev) => ({ ...prev, [m.id]: data }))
      )
    );
    return () => unsubs.forEach((u) => u());
  }, [householdId, meters]);

  useEffect(() => {
    if (!householdId || meters.length === 0) return;
    const unsubs = meters.map((m) =>
      api.subscribeClosedPeriods(householdId, m.id, (data) =>
        setPeriodsByMeter((prev) => ({ ...prev, [m.id]: data }))
      )
    );
    return () => unsubs.forEach((u) => u());
  }, [householdId, meters]);

  const addMeter = useCallback(
    (meter: Omit<Meter, 'id' | 'createdAt'>) => {
      if (!householdId) throw new Error('No hay hogar configurado');
      return api.addMeter(householdId, meter);
    },
    [householdId]
  );

  const updateMeter = useCallback(
    (meterId: string, partial: Partial<Omit<Meter, 'id' | 'createdAt'>>) => {
      if (!householdId) throw new Error('No hay hogar configurado');
      return api.updateMeter(householdId, meterId, partial);
    },
    [householdId]
  );

  const deleteMeter = useCallback(
    (meterId: string) => {
      if (!householdId) throw new Error('No hay hogar configurado');
      return api.deleteMeter(householdId, meterId);
    },
    [householdId]
  );

  const addReading = useCallback(
    (meterId: string, reading: Omit<Reading, 'id' | 'createdAt' | 'meterId'>) => {
      if (!householdId) throw new Error('No hay hogar configurado');
      return api.addReading(householdId, meterId, reading);
    },
    [householdId]
  );

  const updateReading = useCallback(
    (meterId: string, readingId: string, partial: Partial<Pick<Reading, 'date' | 'reading' | 'deltaKwh'>>) => {
      if (!householdId) throw new Error('No hay hogar configurado');
      return api.updateReading(householdId, meterId, readingId, partial);
    },
    [householdId]
  );

  const deleteReading = useCallback(
    (meterId: string, readingId: string) => {
      if (!householdId) throw new Error('No hay hogar configurado');
      return api.deleteReading(householdId, meterId, readingId);
    },
    [householdId]
  );

  const addClosedPeriod = useCallback(
    (meterId: string, period: Omit<ClosedPeriod, 'id' | 'createdAt' | 'meterId'>) => {
      if (!householdId) throw new Error('No hay hogar configurado');
      return api.addClosedPeriod(householdId, meterId, period);
    },
    [householdId]
  );

  const value = useMemo<AppDataContextValue>(
    () => ({
      householdId,
      loadingHousehold,
      joinHousehold,
      leaveHousehold,
      meters,
      metersLoading,
      addMeter,
      updateMeter,
      deleteMeter,
      readingsByMeter,
      addReading,
      updateReading,
      deleteReading,
      periodsByMeter,
      addClosedPeriod,
    }),
    [
      householdId,
      loadingHousehold,
      joinHousehold,
      leaveHousehold,
      meters,
      metersLoading,
      addMeter,
      updateMeter,
      deleteMeter,
      readingsByMeter,
      addReading,
      updateReading,
      deleteReading,
      periodsByMeter,
      addClosedPeriod,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData debe usarse dentro de <AppDataProvider>');
  return ctx;
}
