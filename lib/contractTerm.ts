import type { ContractData } from "./types";

// The trip length isn't a field, so the contract must cover departure plus a typical week.
const TRIP_DAYS = 7;

function toDate(year: string, month: string, day: string) {
  const [y, m, d] = [year, month, day].map((part) => Number(part.trim()));
  if (!y || y < 2000 || !m || m > 12 || !d || d > 31) return null;
  return new Date(y, m - 1, d);
}

function addMonths(date: Date, months: number) {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), lastDay));
}

export function parseMonths(duration: string) {
  const match = duration.match(/^\s*(\d{1,2})\s*сар\s*$/i);
  return match ? Number(match[1]) : 0;
}

function monthsToCoverTrip(start: Date, data: ContractData) {
  const departure = toDate(data.tripYear, data.tripMonth, data.tripDay);
  if (!departure) return 1;
  departure.setDate(departure.getDate() + TRIP_DAYS);
  let months = 1;
  while (months < 12 && addMonths(start, months) < departure) months += 1;
  return months;
}

export function withAutoTerm(data: ContractData, auto: { end: boolean; duration: boolean }): ContractData {
  const start = toDate(data.startYear, data.startMonth, data.startDay);
  if (!start) return data;
  const next = { ...data };
  if (auto.duration) next.duration = `${monthsToCoverTrip(start, data)} сар`;
  const months = parseMonths(next.duration);
  if (auto.end && months) {
    const end = addMonths(start, months);
    next.endYear = String(end.getFullYear());
    next.endMonth = String(end.getMonth() + 1);
    next.endDay = String(end.getDate());
  }
  return next;
}
