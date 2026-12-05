import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Clock,
  Flame,
  Pencil,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { Habit, HabitGridProps, HabitLog } from '../types';
import { formatLocalDateKey, getStreak } from '../utils/storage';

interface DayStatus {
  key: string;
  label: string;
  isToday: boolean;
  done: boolean;
}

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function getLast7Days(habitId: string, habitLog: HabitLog): DayStatus[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days: DayStatus[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = formatLocalDateKey(d);
    const done = (habitLog[key] ?? []).includes(habitId);
    days.push({
      key,
      label: WEEKDAY_LABELS[d.getDay()],
      isToday: offset === 0,
      done,
    });
  }

  return days;
}

function getBentoSpanClass(index: number): string {
  const mod = index % 5;
  if (mod === 0) return 'hv-habit-span-7';
  if (mod === 1) return 'hv-habit-span-5';
  return 'hv-habit-span-4';
}

export function HabitGrid({
  habits,
  completedTodayIds,
  habitLog,
  onToggleHabit,
  onUpdateHabit,
}: HabitGridProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [burstMap, setBurstMap] = useState<Record<string, number>>({});
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftSubtitle, setDraftSubtitle] = useState('');
  const [draftMinutes, setDraftMinutes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const completedSet = useMemo(
    () => new Set(completedTodayIds),
    [completedTodayIds]
  );

  // Close editor modal on Escape
  useEffect(() => {
    if (!editingHabit) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditingHabit(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingHabit]);

  const handleToggle = (habit: Habit) => {
    const willComplete = !completedSet.has(habit.id);
    if (willComplete) {
      setBurstMap((prev) => ({ ...prev, [habit.id]: Date.now() }));
    }
    onToggleHabit(habit.id);
  };

  const openEditor = (habit: Habit) => {
    setEditingHabit(habit);
    setDraftTitle(habit.title);
    setDraftSubtitle(habit.subtitle);
    setDraftMinutes(
      habit.targetMinutes !== undefined ? String(habit.targetMinutes) : ''
    );
    setFormError(null);
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingHabit) return;

    const trimmedTitle = draftTitle.trim();
    const trimmedSubtitle = draftSubtitle.trim();
    if (!trimmedTitle) {
      setFormError('Mission title cannot be empty.');
      return;
    }

    let parsedMinutes: number | undefined = undefined;
    if (draftMinutes.trim() !== '') {
      const n = Number(draftMinutes);
      if (!Number.isFinite(n) || n < 1 || n > 600) {
        setFormError('Target minutes must be between 1 and 600.');
        return;
      }
      parsedMinutes = Math.round(n);
    }

    onUpdateHabit({
      ...editingHabit,
      title: trimmedTitle,
      subtitle: trimmedSubtitle || editingHabit.subtitle,
      targetMinutes: parsedMinutes,
    });
    setEditingHabit(null);
  };

  return (
    <div
      className="hv-habit-section"
      aria-label="Daily Stand Missions"
    >
      <style>{`
        .hv-habit-section {
          position: relative;
          width: 100%;
        }
        .hv-bento-grid {
          display: grid;
          grid-template-columns: repeat(12, minmax(0, 1fr));
          gap: 16px;
        }
        .hv-habit-span-7 {
          grid-column: span 7 / span 7;
        }
        .hv-habit-span-5 {
          grid-column: span 5 / span 5;
        }
        .hv-habit-span-4 {
          grid-column: span 4 / span 4;
        }
        @media (max-width: 1420px) {
          .hv-habit-span-7,
          .hv-habit-span-5,
          .hv-habit-span-4 {
            grid-column: span 6 / span 6;
          }
          .hv-habit-card:last-child:nth-child(odd) {
            grid-column: span 12 / span 12;
          }
        }
        @media (max-width: 640px) {
          .hv-habit-span-7,
          .hv-habit-span-5,
          .hv-habit-span-4,
          .hv-habit-card:last-child:nth-child(odd) {
            grid-column: span 12 / span 12;
          }
        }
        .hv-habit-card {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-width: 0;
          background: linear-gradient(155deg, #170E2E 0%, #0B0714 100%);
          border: 3px solid #000;
          box-shadow: 6px 6px 0 #000;
          overflow: hidden;
          transition: transform 0.18s ease, box-shadow 0.18s ease;
          min-height: 330px;
        }
        .hv-habit-card:hover {
          transform: translate(-2px, -2px);
          box-shadow: 8px 8px 0 #000;
        }
        .hv-halftone-bg {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px);
          background-size: 10px 10px;
          pointer-events: none;
          z-index: 1;
        }
        .hv-art-stage {
          position: relative;
          height: 185px;
          overflow: hidden;
          border-bottom: 3px solid #000;
          background: #0D0819;
        }
        .hv-habit-span-7 .hv-art-stage {
          height: 205px;
        }
        .hv-art-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 20%;
          display: block;
          transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), filter 0.3s ease;
        }
        .hv-habit-card:hover .hv-art-img {
          transform: scale(1.06);
        }
        .hv-art-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(11, 7, 20, 0.15) 0%,
            rgba(11, 7, 20, 0.35) 55%,
            rgba(11, 7, 20, 0.92) 100%
          );
          pointer-events: none;
        }
        .hv-art-fallback {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          overflow: hidden;
        }
        .hv-top-badges {
          position: absolute;
          top: 10px;
          left: 10px;
          right: 10px;
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          justify-content: space-between;
          gap: 6px;
          z-index: 3;
        }
        .hv-stand-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border: 2.5px solid #000;
          box-shadow: 3px 3px 0 #000;
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 0.72rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #0B0714;
        }
        .hv-edit-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 9px;
          background: rgba(11, 7, 20, 0.88);
          color: #fff;
          border: 2px solid #000;
          box-shadow: 2px 2px 0 #000;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 700;
          font-size: 0.72rem;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .hv-edit-btn:hover {
          background: #FFD600;
          color: #0B0714;
        }
        .hv-bottom-art-meta {
          position: absolute;
          left: 12px;
          right: 12px;
          bottom: 8px;
          display: flex;
          flex-wrap: wrap;
          align-items: flex-end;
          justify-content: space-between;
          gap: 6px;
          z-index: 3;
        }
        .hv-stand-name {
          font-family: 'Bangers', sans-serif;
          font-size: 1.45rem;
          letter-spacing: 0.06em;
          line-height: 1;
          text-shadow: 2px 2px 0 #000;
        }
        .hv-streak-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 9px;
          background: #0B0714;
          border: 2px solid #000;
          box-shadow: 2px 2px 0 #000;
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 0.75rem;
          color: #FFD600;
          white-space: nowrap;
        }
        .hv-card-body {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          flex: 1;
          min-width: 0;
          padding: 14px 15px 15px;
          gap: 12px;
        }
        .hv-habit-title-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
        }
        .hv-habit-title {
          margin: 0;
          font-family: 'Syne', 'Plus Jakarta Sans', sans-serif;
          font-weight: 800;
          font-size: 1.15rem;
          line-height: 1.2;
          color: #FFFFFF;
        }
        .hv-minutes-tag {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 8px;
          background: rgba(255, 255, 255, 0.08);
          border: 1.5px solid rgba(255, 255, 255, 0.25);
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 700;
          font-size: 0.72rem;
          color: #E2D9F3;
          white-space: nowrap;
        }
        .hv-habit-subtitle {
          margin: 4px 0 0;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 0.85rem;
          line-height: 1.4;
          color: #C4B5DC;
        }
        .hv-strip-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          min-width: 0;
          padding: 7px 8px;
          background: rgba(0, 0, 0, 0.38);
          border: 2px solid #000;
        }
        .hv-strip-label {
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 0.65rem;
          letter-spacing: 0.08em;
          color: #A896C9;
          text-transform: uppercase;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .hv-strip-days {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 3px;
          min-width: 0;
          flex: 1;
        }
        .hv-day-pip {
          flex: 1 1 0;
          min-width: 18px;
          max-width: 24px;
          height: 21px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #000;
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 0.6rem;
          transition: transform 0.15s ease;
        }
        .hv-crush-btn {
          position: relative;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 14px;
          border: 3px solid #000;
          box-shadow: 4px 4px 0 #000;
          font-family: 'Bangers', 'Syne', sans-serif;
          font-size: 1.22rem;
          letter-spacing: 0.08em;
          cursor: pointer;
          transition: transform 0.1s ease, box-shadow 0.1s ease;
        }
        .hv-crush-btn:active {
          transform: translate(2px, 2px);
          box-shadow: 2px 2px 0 #000;
        }
        .hv-sfx-burst {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          z-index: 20;
        }
        .hv-sfx-burst-badge {
          padding: 8px 18px;
          background: #FFD600;
          color: #0B0714;
          border: 3px solid #000;
          box-shadow: 5px 5px 0 #FF1E7A;
          font-family: 'Noto Sans TC', 'Bangers', sans-serif;
          font-weight: 900;
          font-size: 1.85rem;
          letter-spacing: 0.04em;
          transform: rotate(-7deg);
        }
        .hv-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 90;
          background: rgba(7, 4, 15, 0.82);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
        }
        .hv-modal-panel {
          width: 100%;
          max-width: 460px;
          background: linear-gradient(160deg, #1E1138 0%, #0E081A 100%);
          border: 4px solid #000;
          box-shadow: 9px 9px 0 #000;
          padding: 22px;
          color: #fff;
        }
        .hv-field-label {
          display: block;
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 0.74rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #FFD600;
          margin-bottom: 6px;
        }
        .hv-input {
          width: 100%;
          box-sizing: border-box;
          padding: 10px 12px;
          background: #0B0714;
          color: #FFFFFF;
          border: 2.5px solid #000;
          box-shadow: 3px 3px 0 #000;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 0.92rem;
          font-weight: 600;
          outline: none;
        }
        .hv-input:focus {
          border-color: #00F0FF;
        }
      `}</style>

      <div className="hv-bento-grid">
        {habits.map((habit, index) => {
          const isCompleted = completedSet.has(habit.id);
          const streak = getStreak(habit.id, habitLog);
          const last7 = getLast7Days(habit.id, habitLog);
          const imgFailed = Boolean(failedImages[habit.id]);
          const burstKey = burstMap[habit.id];

          return (
            <motion.article
              key={habit.id}
              layout
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className={`hv-habit-card ${getBentoSpanClass(index)}`}
              style={{
                boxShadow: isCompleted
                  ? `6px 6px 0 #000, 0 0 24px ${habit.accentColor}44`
                  : '6px 6px 0 #000',
                borderColor: '#000',
              }}
            >
              <div className="hv-halftone-bg" />

              {/* Impact Burst SFX Overlay */}
              <AnimatePresence>
                {burstKey && isCompleted && (
                  <motion.div
                    key={burstKey}
                    className="hv-sfx-burst"
                    initial={{ opacity: 0, scale: 0.4, rotate: -18 }}
                    animate={{
                      opacity: [0, 1, 1, 0],
                      scale: [0.45, 1.2, 1.08, 1.35],
                      rotate: [-16, -5, -8, 2],
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.78, ease: 'easeOut' }}
                    onAnimationComplete={() => {
                      setBurstMap((prev) => {
                        if (prev[habit.id] !== burstKey) return prev;
                        const next = { ...prev };
                        delete next[habit.id];
                        return next;
                      });
                    }}
                  >
                    <div
                      className="hv-sfx-burst-badge"
                      style={{
                        boxShadow: `5px 5px 0 ${habit.accentColor}`,
                      }}
                    >
                      {habit.sfx}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Artwork Header */}
              <div className="hv-art-stage">
                {!imgFailed && habit.artPath ? (
                  <img
                    src={habit.artPath}
                    alt={`${habit.standName} — ${habit.title}`}
                    className="hv-art-img"
                    style={{
                      filter: isCompleted
                        ? 'saturate(1.25) contrast(1.06)'
                        : 'saturate(0.95)',
                    }}
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [habit.id]: true }))
                    }
                  />
                ) : (
                  <div
                    className="hv-art-fallback"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${habit.accentColor}55, #1D0B38 62%, #0B0714 100%)`,
                    }}
                  >
                    <Sparkles size={42} color={habit.accentColor} />
                    <span
                      style={{
                        fontFamily: "'Noto Sans TC', 'Bangers', sans-serif",
                        fontWeight: 900,
                        fontSize: '1.5rem',
                        color: '#FFD600',
                        textShadow: '2px 2px 0 #000',
                      }}
                    >
                      {habit.sfx}
                    </span>
                  </div>
                )}

                <div className="hv-art-scrim" />

                <div className="hv-top-badges">
                  <span
                    className="hv-stand-chip"
                    style={{ background: habit.accentColor }}
                  >
                    <Sparkles size={12} />
                    {habit.standStat}
                  </span>

                  <button
                    type="button"
                    className="hv-edit-btn"
                    onClick={() => openEditor(habit)}
                    aria-label={`Customize ${habit.title}`}
                  >
                    <Pencil size={12} />
                    <span>Customize</span>
                  </button>
                </div>

                <div className="hv-bottom-art-meta">
                  <div>
                    <div
                      style={{
                        fontFamily: "'Noto Sans TC', sans-serif",
                        fontWeight: 900,
                        fontSize: '0.72rem',
                        color: habit.accentColor,
                        letterSpacing: '0.08em',
                        textShadow: '1px 1px 0 #000',
                      }}
                    >
                      STAND: {habit.sfx}
                    </div>
                    <div
                      className="hv-stand-name"
                      style={{ color: '#FFFFFF' }}
                    >
                      {habit.standName.toUpperCase()}
                    </div>
                  </div>

                  <div className="hv-streak-badge" title="Current consecutive-day streak">
                    <Flame
                      size={14}
                      color={streak > 0 ? '#FF6B00' : '#7C6C9B'}
                      fill={streak > 0 ? '#FFD600' : 'none'}
                    />
                    <span>{streak}D STREAK</span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="hv-card-body">
                <div>
                  <div className="hv-habit-title-row">
                    <h3 className="hv-habit-title">{habit.title}</h3>
                    {habit.targetMinutes !== undefined && (
                      <span className="hv-minutes-tag">
                        <Clock size={12} color={habit.accentColor} />
                        {habit.targetMinutes}m
                      </span>
                    )}
                  </div>
                  <p className="hv-habit-subtitle">{habit.subtitle}</p>
                </div>

                {/* 7-Day Mini Completion Strip */}
                <div className="hv-strip-row">
                  <span className="hv-strip-label">7D LOG</span>
                  <div className="hv-strip-days">
                    {last7.map((day) => (
                      <div
                        key={day.key}
                        title={`${day.key}${day.done ? ' — Crushed!' : ''}`}
                        className="hv-day-pip"
                        style={{
                          background: day.done
                            ? habit.accentColor
                            : day.isToday
                              ? 'rgba(255, 214, 0, 0.14)'
                              : 'rgba(255, 255, 255, 0.06)',
                          color: day.done ? '#0B0714' : '#B5A6D1',
                          borderColor: day.isToday ? '#FFD600' : '#000',
                          boxShadow: day.done
                            ? `0 0 8px ${habit.accentColor}66`
                            : 'none',
                        }}
                      >
                        {day.done ? <Check size={12} strokeWidth={3} /> : day.label}
                      </div>
                    ))}
                  </div>
                </div>

                {/* CRUSH IT! / CRUSHED ★ Toggle Button */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  whileHover={{ scale: 1.015 }}
                  onClick={() => handleToggle(habit)}
                  className="hv-crush-btn"
                  aria-pressed={isCompleted}
                  style={{
                    background: isCompleted
                      ? `linear-gradient(90deg, ${habit.accentColor}, #FFD600)`
                      : '#2A0845',
                    color: isCompleted ? '#0B0714' : '#FFD600',
                  }}
                >
                  {isCompleted ? (
                    <>
                      <Check size={20} strokeWidth={3.2} />
                      <span>CRUSHED ★</span>
                    </>
                  ) : (
                    <>
                      <Zap size={18} strokeWidth={2.8} />
                      <span>CRUSH IT!</span>
                    </>
                  )}
                </motion.button>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Customize Habit Modal */}
      <AnimatePresence>
        {editingHabit && (
          <motion.div
            className="hv-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingHabit(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="hv-edit-habit-heading"
              className="hv-modal-panel"
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '14px',
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "'Syne', sans-serif",
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      letterSpacing: '0.12em',
                      color: editingHabit.accentColor,
                      textTransform: 'uppercase',
                    }}
                  >
                    CUSTOMIZE STAND: {editingHabit.standName}
                  </div>
                  <h3
                    id="hv-edit-habit-heading"
                    style={{
                      margin: '4px 0 0',
                      fontFamily: "'Bangers', sans-serif",
                      fontSize: '1.75rem',
                      letterSpacing: '0.05em',
                      color: '#fff',
                    }}
                  >
                    EDIT MISSION DETAILS
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingHabit(null)}
                  aria-label="Close editor"
                  style={{
                    background: '#FF1E7A',
                    color: '#fff',
                    border: '2.5px solid #000',
                    boxShadow: '3px 3px 0 #000',
                    width: '34px',
                    height: '34px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <form
                onSubmit={handleSaveEdit}
                style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
              >
                <div>
                  <label htmlFor="hv-habit-title" className="hv-field-label">
                    Habit Title
                  </label>
                  <input
                    id="hv-habit-title"
                    type="text"
                    className="hv-input"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="e.g. School Homework"
                    maxLength={60}
                  />
                </div>

                <div>
                  <label htmlFor="hv-habit-subtitle" className="hv-field-label">
                    Mission Subtitle
                  </label>
                  <input
                    id="hv-habit-subtitle"
                    type="text"
                    className="hv-input"
                    value={draftSubtitle}
                    onChange={(e) => setDraftSubtitle(e.target.value)}
                    placeholder="e.g. Finish daily assignments & review notes"
                    maxLength={120}
                  />
                </div>

                <div>
                  <label htmlFor="hv-habit-minutes" className="hv-field-label">
                    Target Minutes (optional)
                  </label>
                  <input
                    id="hv-habit-minutes"
                    type="number"
                    min={1}
                    max={600}
                    className="hv-input"
                    value={draftMinutes}
                    onChange={(e) => setDraftMinutes(e.target.value)}
                    placeholder="e.g. 45"
                  />
                </div>

                {formError && (
                  <div
                    role="alert"
                    style={{
                      padding: '8px 12px',
                      background: '#FF1E7A',
                      color: '#fff',
                      border: '2px solid #000',
                      fontWeight: 700,
                      fontSize: '0.84rem',
                    }}
                  >
                    {formError}
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '10px',
                    marginTop: '4px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setEditingHabit(null)}
                    style={{
                      padding: '10px 16px',
                      background: '#170E2E',
                      color: '#E2D9F3',
                      border: '2.5px solid #000',
                      boxShadow: '3px 3px 0 #000',
                      fontFamily: "'Syne', sans-serif",
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '10px 18px',
                      background: '#FFD600',
                      color: '#0B0714',
                      border: '2.5px solid #000',
                      boxShadow: '4px 4px 0 #000',
                      fontFamily: "'Bangers', 'Syne', sans-serif",
                      fontSize: '1.15rem',
                      letterSpacing: '0.07em',
                      cursor: 'pointer',
                    }}
                  >
                    SAVE STAND
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default HabitGrid;
