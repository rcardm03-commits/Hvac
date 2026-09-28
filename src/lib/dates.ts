import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';

export const toIsoDate = (d: Date): string => format(d, 'yyyy-MM-dd');

export const todayIso = (): string => toIsoDate(new Date());

export const parseIso = (s: string): Date => parseISO(s);

export const daysBetween = (startIso: string, endIso: string): number =>
  differenceInCalendarDays(parseISO(endIso), parseISO(startIso));

export const addDaysIso = (startIso: string, days: number): string => toIsoDate(addDays(parseISO(startIso), days));

export const formatDisplay = (iso: string): string => format(parseISO(iso), 'dd/MM/yyyy');

export const shortDisplay = (iso: string): string => format(parseISO(iso), 'dd MMM');
