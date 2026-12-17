import type { SpendingLog, UserCard } from '../types/card';

const CARDS_STORAGE_KEY = 'cardpick:user_cards:v6';
const LOGS_STORAGE_KEY = 'cardpick:spending_logs:v1';

function isBrowserStorageAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadLocalCards(): readonly UserCard[] | null {
  if (!isBrowserStorageAvailable()) {
    return null;
  }

  const raw = window.localStorage.getItem(CARDS_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return null;
    }
    return parsed as readonly UserCard[];
  } catch {
    return null;
  }
}

export function saveLocalCards(cards: readonly UserCard[]): void {
  if (!isBrowserStorageAvailable()) {
    return;
  }
  window.localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(cards));
}

export function loadLocalLogs(): readonly SpendingLog[] {
  if (!isBrowserStorageAvailable()) {
    return [];
  }

  const raw = window.localStorage.getItem(LOGS_STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as readonly SpendingLog[];
  } catch {
    return [];
  }
}

export function saveLocalLogs(logs: readonly SpendingLog[]): void {
  if (!isBrowserStorageAvailable()) {
    return;
  }
  window.localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
}
