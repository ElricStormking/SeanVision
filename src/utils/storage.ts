import { Habit, HabitId, HabitLog, VisionCard } from '../types';
import { DEFAULT_HABITS, DEFAULT_VISION_CARDS, MJ_CLIPS } from '../data/presets';
import { resolveAssetUrl } from './assets';

const KEYS = {
  habits: 'crush2027_habits_v1',
  habitLog: 'crush2027_habit_log_v1',
  visionCards: 'crush2027_vision_cards_v1',
  activeClipId: 'crush2027_active_clip_v1',
  sfxEnabled: 'crush2027_sfx_enabled_v1',
} as const;

export function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return formatLocalDateKey(new Date());
}

export function getStreak(habitId: HabitId, habitLog: HabitLog): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = formatLocalDateKey(today);

  const cursor = new Date(today);
  // If not completed today yet, start checking from yesterday so an active streak isn't broken mid-day
  if (!(habitLog[todayKey] ?? []).includes(habitId)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  for (let i = 0; i < 730; i++) {
    const key = formatLocalDateKey(cursor);
    if ((habitLog[key] ?? []).includes(habitId)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing failures
  }
}

export function loadHabits(): Habit[] {
  const loaded = safeReadJson<Habit[]>(KEYS.habits, DEFAULT_HABITS);
  const items = Array.isArray(loaded) && loaded.length > 0 ? loaded : DEFAULT_HABITS;
  return items.map((h) => ({ ...h, artPath: resolveAssetUrl(h.artPath) }));
}

export function saveHabits(habits: Habit[]): void {
  safeWriteJson(KEYS.habits, habits);
}

export function loadHabitLog(): HabitLog {
  const loaded = safeReadJson<HabitLog>(KEYS.habitLog, {});
  return loaded && typeof loaded === 'object' && !Array.isArray(loaded) ? loaded : {};
}

export function saveHabitLog(log: HabitLog): void {
  safeWriteJson(KEYS.habitLog, log);
}

export function loadVisionCards(): VisionCard[] {
  const loaded = safeReadJson<VisionCard[]>(KEYS.visionCards, DEFAULT_VISION_CARDS);
  const items = Array.isArray(loaded) && loaded.length > 0 ? loaded : DEFAULT_VISION_CARDS;
  return items.map((c) => ({ ...c, imageUrl: resolveAssetUrl(c.imageUrl) }));
}

export function saveVisionCards(cards: VisionCard[]): void {
  safeWriteJson(KEYS.visionCards, cards);
}

export function loadActiveClipId(): string {
  const fallback = MJ_CLIPS[0].id;
  try {
    const raw = window.localStorage.getItem(KEYS.activeClipId);
    if (!raw) return fallback;
    return MJ_CLIPS.some((c) => c.id === raw) ? raw : fallback;
  } catch {
    return fallback;
  }
}

export function saveActiveClipId(clipId: string): void {
  try {
    window.localStorage.setItem(KEYS.activeClipId, clipId);
  } catch {
    // Ignore storage failures
  }
}

export function loadSfxEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(KEYS.sfxEnabled);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveSfxEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(KEYS.sfxEnabled, String(enabled));
  } catch {
    // Ignore storage failures
  }
}
