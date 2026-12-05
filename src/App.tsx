import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Sparkles, Trophy, X, Zap } from 'lucide-react';
import { HabitGrid } from './components/HabitGrid';
import { HeroStage } from './components/HeroStage';
import { StandRadar } from './components/StandRadar';
import { VisionBoard } from './components/VisionBoard';
import { CinemaMode } from './components/CinemaMode';
import { MJ_CLIPS } from './data/presets';
import { Habit, HabitLog, LocalMedia, VisionCard } from './types';
import { playAwakenFanfare, playOraHit, startGroove, stopGroove } from './utils/sfx';
import {
  getTodayKey,
  loadActiveClipId,
  loadHabitLog,
  loadHabits,
  loadSfxEnabled,
  loadVisionCards,
  saveActiveClipId,
  saveHabitLog,
  saveHabits,
  saveSfxEnabled,
  saveVisionCards,
} from './utils/storage';

export function App() {
  const [habits, setHabits] = useState<Habit[]>(() => loadHabits());
  const [habitLog, setHabitLog] = useState<HabitLog>(() => loadHabitLog());
  const [visionCards, setVisionCards] = useState<VisionCard[]>(() => loadVisionCards());
  const [activeClipId, setActiveClipId] = useState<string>(() => loadActiveClipId());
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => loadSfxEnabled());
  const [groovePlaying, setGroovePlaying] = useState<boolean>(false);
  const [localMedia, setLocalMedia] = useState<LocalMedia>(null);
  const [cinemaOpen, setCinemaOpen] = useState<boolean>(false);
  const [awakenOpen, setAwakenOpen] = useState<boolean>(false);

  const localMediaUrlRef = useRef<string | null>(null);
  const todayKey = getTodayKey();
  const completedTodayIds = useMemo(
    () => habitLog[todayKey] ?? [],
    [habitLog, todayKey]
  );

  const activeClip = useMemo(
    () => MJ_CLIPS.find((clip) => clip.id === activeClipId) ?? MJ_CLIPS[0],
    [activeClipId]
  );

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  useEffect(() => {
    saveHabitLog(habitLog);
  }, [habitLog]);

  useEffect(() => {
    saveVisionCards(visionCards);
  }, [visionCards]);

  useEffect(() => {
    saveActiveClipId(activeClipId);
  }, [activeClipId]);

  useEffect(() => {
    saveSfxEnabled(sfxEnabled);
  }, [sfxEnabled]);

  useEffect(() => {
    return () => {
      stopGroove();
      if (localMediaUrlRef.current) {
        URL.revokeObjectURL(localMediaUrlRef.current);
      }
    };
  }, []);

  const handleSelectClip = useCallback((id: string) => {
    setActiveClipId(id);
  }, []);

  const handleLoadLocalMedia = useCallback((file: File) => {
    if (localMediaUrlRef.current) {
      URL.revokeObjectURL(localMediaUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    localMediaUrlRef.current = url;
    const kind: 'video' | 'audio' = file.type.startsWith('audio') ? 'audio' : 'video';
    setLocalMedia({ url, name: file.name, kind });
  }, []);

  const handleClearLocalMedia = useCallback(() => {
    if (localMediaUrlRef.current) {
      URL.revokeObjectURL(localMediaUrlRef.current);
      localMediaUrlRef.current = null;
    }
    setLocalMedia(null);
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxEnabled((prev) => !prev);
  }, []);

  const handleToggleGroove = useCallback(() => {
    setGroovePlaying((prev) => {
      const next = !prev;
      if (next) {
        startGroove();
      } else {
        stopGroove();
      }
      return next;
    });
  }, []);

  const handleToggleHabit = useCallback(
    (id: string) => {
      const key = getTodayKey();
      const prevIds = habitLog[key] ?? [];
      const isCurrentlyDone = prevIds.includes(id);

      const nextIds = isCurrentlyDone
        ? prevIds.filter((item) => item !== id)
        : [...prevIds, id];

      setHabitLog((prev) => ({
        ...prev,
        [key]: nextIds,
      }));

      if (!isCurrentlyDone) {
        if (sfxEnabled) {
          playOraHit();
        }
        const justCompletedAll =
          habits.length > 0 &&
          prevIds.length < habits.length &&
          nextIds.length === habits.length;
        if (justCompletedAll) {
          if (sfxEnabled) {
            playAwakenFanfare();
          }
          setAwakenOpen(true);
        }
      }
    },
    [habitLog, habits.length, sfxEnabled]
  );

  const handleUpdateHabit = useCallback((updated: Habit) => {
    setHabits((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
  }, []);

  const handleAddCard = useCallback((card: Omit<VisionCard, 'id'>) => {
    const id = `vision-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setVisionCards((prev) => [{ ...card, id }, ...prev]);
  }, []);

  const handleUpdateCardImage = useCallback((id: string, dataUrl: string) => {
    setVisionCards((prev) =>
      prev.map((card) => (card.id === id ? { ...card, imageUrl: dataUrl } : card))
    );
  }, []);

  const handleDeleteCard = useCallback((id: string) => {
    setVisionCards((prev) => prev.filter((card) => card.id !== id));
  }, []);

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      {/* Ambient Manga Halftone Backdrop Layer */}
      <div
        className="manga-halftone"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.4,
          zIndex: 0,
        }}
      />

      <main className="crush-container" style={{ position: 'relative', zIndex: 1 }}>
        {/* HERO STAGE: JOJO x MJ VISION & SOUNDTRACK DECK */}
        <section aria-label="MJ Vision Stage" style={{ marginBottom: '2.25rem' }}>
          <HeroStage
            clips={MJ_CLIPS}
            activeClipId={activeClipId}
            onSelectClip={handleSelectClip}
            localMedia={localMedia}
            onLoadLocalMedia={handleLoadLocalMedia}
            onClearLocalMedia={handleClearLocalMedia}
            onOpenCinema={() => setCinemaOpen(true)}
            completedTodayCount={completedTodayIds.length}
            totalHabits={habits.length}
            sfxEnabled={sfxEnabled}
            onToggleSfx={handleToggleSfx}
            groovePlaying={groovePlaying}
            onToggleGroove={handleToggleGroove}
          />
        </section>

        {/* DAILY STAND MISSIONS + STAND STAT RADAR */}
        <section
          aria-label="Daily Stand Habits and Radar"
          style={{ marginBottom: '2.75rem' }}
        >
          <div className="crush-section-header">
            <div>
              <div
                className="manga-badge"
                style={{ backgroundColor: '#FFD600', color: '#0B0714', marginBottom: '0.5rem' }}
              >
                <Zap size={14} />
                <span>CHAPTER 01 // DAILY STAND TRAINING</span>
              </div>
              <h2
                className="manga-title"
                style={{
                  margin: 0,
                  fontSize: 'clamp(2rem, 4vw, 3rem)',
                  color: '#FFFFFF',
                }}
              >
                TODAY&apos;S 5 STAND HABITS
              </h2>
            </div>

            <div
              className="manga-badge"
              style={{
                backgroundColor:
                  completedTodayIds.length === habits.length && habits.length > 0
                    ? '#22C55E'
                    : '#2A0845',
                color: '#FFFFFF',
                fontSize: '0.85rem',
                padding: '0.45rem 0.9rem',
              }}
            >
              <Flame size={15} color="#FFD600" />
              <span>
                {completedTodayIds.length} / {habits.length} CRUSHED ({todayKey})
              </span>
            </div>
          </div>

          <div className="crush-main-grid">
            <HabitGrid
              habits={habits}
              completedTodayIds={completedTodayIds}
              habitLog={habitLog}
              onToggleHabit={handleToggleHabit}
              onUpdateHabit={handleUpdateHabit}
            />

            <StandRadar
              habits={habits}
              completedTodayIds={completedTodayIds}
              habitLog={habitLog}
            />
          </div>
        </section>

        {/* 2027 VISION BOARD COLLAGE */}
        <section aria-label="2027 Vision Board" style={{ marginBottom: '2.5rem' }}>
          <VisionBoard
            cards={visionCards}
            onAddCard={handleAddCard}
            onUpdateCardImage={handleUpdateCardImage}
            onDeleteCard={handleDeleteCard}
            onOpenCinema={() => setCinemaOpen(true)}
          />
        </section>

        <footer
          style={{
            borderTop: '3px solid #2A0845',
            paddingTop: '1.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            color: '#C4B5FD',
            fontSize: '0.85rem',
          }}
        >
          <span style={{ fontWeight: 700, letterSpacing: '0.04em' }}>
            CRUSH 2027 // JOJO 冒險野郎 × KING OF POP VISION ENGINE
          </span>
          <span>Local-first persistence • Built for daily momentum</span>
        </footer>
      </main>

      {/* CINEMA MODE FULLSCREEN SLIDESHOW */}
      <CinemaMode
        isOpen={cinemaOpen}
        onClose={() => setCinemaOpen(false)}
        cards={visionCards}
        habits={habits}
        completedTodayIds={completedTodayIds}
        activeClip={activeClip}
        clips={MJ_CLIPS}
        onSelectClip={handleSelectClip}
        localMedia={localMedia}
        groovePlaying={groovePlaying}
        onToggleGroove={handleToggleGroove}
      />

      {/* STAND AWAKENED 5/5 CELEBRATION OVERLAY */}
      <AnimatePresence>
        {awakenOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 120,
              backgroundColor: 'rgba(11, 7, 20, 0.9)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.25rem',
            }}
            onClick={() => setAwakenOpen(false)}
          >
            <div
              className="manga-speedlines-gold"
              style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.7 }}
            />

            <motion.div
              initial={{ scale: 0.75, rotate: -4, y: 30 }}
              animate={{ scale: 1, rotate: 0, y: 0 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="manga-panel-gold stand-aura-active"
              style={{
                maxWidth: '640px',
                width: '100%',
                padding: '2.25rem 2rem',
                textAlign: 'center',
                overflow: 'hidden',
              }}
            >
              <button
                type="button"
                aria-label="Dismiss Stand Awakened celebration"
                onClick={() => setAwakenOpen(false)}
                className="manga-btn manga-btn-dark"
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  padding: '0.4rem',
                  borderRadius: '0',
                }}
              >
                <X size={18} />
              </button>

              <div
                className="manga-sfx manga-sfx-gold"
                style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}
              >
                ゴゴゴゴ オラオラオラ! ドドドド
              </div>

              <div
                style={{
                  width: '76px',
                  height: '76px',
                  margin: '0 auto 1rem',
                  background: 'linear-gradient(135deg, #FFD600, #FF1E7A)',
                  border: '4px solid #000',
                  boxShadow: '5px 5px 0 #000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: 'rotate(-6deg)',
                }}
              >
                <Trophy size={40} color="#0B0714" strokeWidth={2.6} />
              </div>

              <h2
                className="manga-title"
                style={{
                  margin: '0 0 0.75rem',
                  fontSize: 'clamp(2.3rem, 6vw, 3.6rem)',
                  color: '#FFD600',
                }}
              >
                STAND AWAKENED! 5/5 DAY CRUSHED!
              </h2>

              <p
                style={{
                  margin: '0 auto 1.65rem',
                  maxWidth: '460px',
                  color: '#F8FAFC',
                  fontSize: '1.05rem',
                  lineHeight: 1.55,
                  fontWeight: 600,
                }}
              >
                Every daily mission conquered. Your 2027 Stand Power is surging at peak
                frequency — cue the King of Pop and watch your vision come alive!
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: '0.9rem',
                }}
              >
                <button
                  type="button"
                  className="manga-btn manga-btn-gold"
                  style={{ padding: '0.85rem 1.5rem', fontSize: '0.95rem' }}
                  onClick={() => {
                    setAwakenOpen(false);
                    setCinemaOpen(true);
                  }}
                >
                  <Sparkles size={18} />
                  <span>LAUNCH VISION MOVIE</span>
                </button>

                <button
                  type="button"
                  className="manga-btn manga-btn-cyan"
                  style={{ padding: '0.85rem 1.5rem', fontSize: '0.95rem' }}
                  onClick={() => setAwakenOpen(false)}
                >
                  <span>KEEP CRUSHING 2027</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
