export type HabitId = string;

export interface Habit {
  id: HabitId;
  title: string;
  subtitle: string;
  standName: string;
  standStat: string; // e.g., "PRECISION", "POWER", "GROWTH", "WISDOM", "SPIRIT"
  sfx: string;       // e.g., "オラオラ!", "ドドドド", "ゴゴゴゴ"
  accentColor: string;
  artPath: string;   // e.g., "/art/hero-homework.png"
  targetMinutes?: number;
}

export type HabitLog = Record<string, HabitId[]>; // key: "YYYY-MM-DD"

export interface MJClip {
  id: string;
  title: string;
  subtitle: string;
  youtubeId: string;
  startSeconds: number;
  endSeconds: number;
  vibeTag: string;
  accentColor: string;
}

export interface VisionCard {
  id: string;
  title: string;
  category: string;
  quote: string;
  sfx: string;
  imageUrl: string;
  accentColor: string;
  targetDate: string;
}

export type LocalMedia = {
  url: string;
  name: string;
  kind: 'video' | 'audio';
} | null;

export interface HeroStageProps {
  clips: MJClip[];
  activeClipId: string;
  onSelectClip: (id: string) => void;
  localMedia: LocalMedia;
  onLoadLocalMedia: (file: File) => void;
  onClearLocalMedia: () => void;
  onOpenCinema: () => void;
  completedTodayCount: number;
  totalHabits: number;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  groovePlaying: boolean;
  onToggleGroove: () => void;
}

export interface HabitGridProps {
  habits: Habit[];
  completedTodayIds: string[];
  habitLog: HabitLog;
  onToggleHabit: (id: string) => void;
  onUpdateHabit: (habit: Habit) => void;
}

export interface StandRadarProps {
  habits: Habit[];
  completedTodayIds: string[];
  habitLog: HabitLog;
}

export interface VisionBoardProps {
  cards: VisionCard[];
  onAddCard: (card: Omit<VisionCard, 'id'>) => void;
  onUpdateCardImage: (id: string, dataUrl: string) => void;
  onDeleteCard: (id: string) => void;
  onOpenCinema: () => void;
}

export interface CinemaModeProps {
  isOpen: boolean;
  onClose: () => void;
  cards: VisionCard[];
  habits: Habit[];
  completedTodayIds: string[];
  activeClip: MJClip;
  clips: MJClip[];
  onSelectClip: (id: string) => void;
  localMedia: LocalMedia;
  groovePlaying: boolean;
  onToggleGroove: () => void;
}
