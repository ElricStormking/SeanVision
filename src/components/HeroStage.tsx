import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Disc3,
  ExternalLink,
  Film,
  Flame,
  Music,
  Play,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { HeroStageProps } from '../types';

interface CountdownState {
  is2027: boolean;
  isPast2027: boolean;
  dayOf2027: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeCountdown(now: Date): CountdownState {
  const year = now.getFullYear();
  if (year === 2027) {
    const startOf2027 = new Date(2027, 0, 1, 0, 0, 0);
    const dayOf2027 = Math.max(
      1,
      Math.floor((now.getTime() - startOf2027.getTime()) / 86400000) + 1
    );
    return {
      is2027: true,
      isPast2027: false,
      dayOf2027,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  if (year > 2027) {
    return {
      is2027: false,
      isPast2027: true,
      dayOf2027: 365,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const target = new Date(2027, 0, 1, 0, 0, 0);
  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    is2027: false,
    isPast2027: false,
    dayOf2027: 0,
    days,
    hours,
    minutes,
    seconds,
  };
}

const EQ_BAR_COLORS = [
  '#FFD600',
  '#FF1E7A',
  '#00F0FF',
  '#A855F7',
  '#22C55E',
  '#FFD600',
  '#00F0FF',
  '#FF1E7A',
  '#A855F7',
  '#FFD600',
  '#22C55E',
  '#00F0FF',
  '#FF1E7A',
  '#FFD600',
  '#A855F7',
  '#00F0FF',
  '#FF1E7A',
  '#22C55E',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function HeroStage({
  clips,
  activeClipId,
  onSelectClip,
  localMedia,
  onLoadLocalMedia,
  onClearLocalMedia,
  onOpenCinema,
  completedTodayCount,
  totalHabits,
  sfxEnabled,
  onToggleSfx,
  groovePlaying,
  onToggleGroove,
}: HeroStageProps) {
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    computeCountdown(new Date())
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const activeClip = useMemo(
    () => clips.find((clip) => clip.id === activeClipId) ?? clips[0],
    [clips, activeClipId]
  );

  const standPowerPct =
    totalHabits > 0 ? Math.round((completedTodayCount / totalHabits) * 100) : 0;
  const isAwakened = totalHabits > 0 && completedTodayCount >= totalHabits;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onLoadLocalMedia(file);
    }
    e.target.value = '';
  };

  const youtubeEmbedSrc = activeClip
    ? `https://www.youtube.com/embed/${activeClip.youtubeId}?start=${activeClip.startSeconds}&end=${activeClip.endSeconds}&rel=0&modestbranding=1`
    : '';

  const youtubeWatchUrl = activeClip
    ? `https://www.youtube.com/watch?v=${activeClip.youtubeId}&t=${activeClip.startSeconds}s`
    : 'https://www.youtube.com';

  return (
    <div
      className={`manga-panel ${isAwakened ? 'stand-aura-active' : ''}`}
      style={{
        overflow: 'hidden',
        padding: 'clamp(1.1rem, 2.5vw, 2rem)',
        background:
          'linear-gradient(145deg, rgba(42, 8, 69, 0.92) 0%, rgba(18, 11, 36, 0.98) 55%, rgba(11, 7, 20, 0.99) 100%)',
      }}
    >
      {/* Background comic speed-lines */}
      <div
        className="manga-speedlines"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.7 }}
      />

      {/* Floating JoJo SFX overlays */}
      <motion.div
        aria-hidden="true"
        className="manga-sfx"
        animate={{ y: [0, -8, 0], rotate: [-8, -4, -8] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          top: '0.75rem',
          right: '1.25rem',
          fontSize: 'clamp(1.6rem, 3.5vw, 2.8rem)',
          zIndex: 1,
          opacity: 0.9,
        }}
      >
        ゴゴゴゴ
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="manga-sfx manga-sfx-cyan"
        animate={{ y: [0, 7, 0], rotate: [5, 8, 5] }}
        transition={{ duration: 2.9, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          bottom: '0.65rem',
          right: '1.35rem',
          fontSize: 'clamp(1.3rem, 2.5vw, 2.1rem)',
          zIndex: 1,
          opacity: 0.75,
        }}
      >
        ドドドド
      </motion.div>

      <div style={{ position: 'relative', zIndex: 2 }}>
        {/* TOP ROW: BADGE + STAND POWER + COUNTDOWN */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.9rem',
            marginBottom: '1.15rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <span
              className="manga-badge"
              style={{
                backgroundColor: '#FFD600',
                color: '#0B0714',
                fontSize: '0.8rem',
              }}
            >
              <Sparkles size={14} />
              <span>JOJO 冒險野郎 × KING OF POP</span>
            </span>

            <span
              className="manga-badge"
              data-testid="stand-power-badge"
              style={{
                backgroundColor: isAwakened ? '#22C55E' : '#2A0845',
                color: '#FFFFFF',
                borderColor: isAwakened ? '#000' : '#FFD600',
              }}
            >
              <Flame size={14} color={isAwakened ? '#0B0714' : '#FFD600'} />
              <span>
                STAND POWER: {completedTodayCount} / {totalHabits} ({standPowerPct}%)
              </span>
            </span>
          </div>

          {/* LIVE COUNTDOWN TO JAN 1, 2027 (OR DAY X / 365 IN 2027) */}
          <div
            data-testid="countdown-2027"
            className="manga-panel-gold"
            style={{
              padding: '0.5rem 0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Zap size={16} color="#FFD600" />
              <span
                className="manga-heading"
                style={{
                  fontSize: '0.72rem',
                  color: '#FFD600',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                {countdown.is2027
                  ? '2027 STAND YEAR'
                  : countdown.isPast2027
                    ? '2027+ LEGACY'
                    : 'TARGET // JAN 1, 2027'}
              </span>
            </div>

            {countdown.is2027 ? (
              <span
                className="manga-title"
                style={{
                  fontSize: '1.35rem',
                  color: '#00F0FF',
                  letterSpacing: '0.05em',
                }}
              >
                DAY {countdown.dayOf2027} / 365
              </span>
            ) : countdown.isPast2027 ? (
              <span
                className="manga-title"
                style={{ fontSize: '1.25rem', color: '#00F0FF' }}
              >
                YEAR CONQUERED
              </span>
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  color: '#FFFFFF',
                }}
              >
                <span style={{ color: '#00F0FF' }}>{countdown.days}D</span>
                <span style={{ color: '#FF1E7A' }}>:</span>
                <span>{pad2(countdown.hours)}H</span>
                <span style={{ color: '#FF1E7A' }}>:</span>
                <span>{pad2(countdown.minutes)}M</span>
                <span style={{ color: '#FF1E7A' }}>:</span>
                <span style={{ color: '#FFD600' }}>{pad2(countdown.seconds)}S</span>
              </div>
            )}
          </div>
        </div>

        {/* MAIN SPLIT: KINETIC TITLE + CTA (LEFT) & MJ CLIP DECK (RIGHT) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: '1.6rem',
            alignItems: 'center',
          }}
        >
          {/* LEFT: KINETIC HEADER, EQUALIZER, CTA */}
          <div style={{ minWidth: 0 }}>
            <motion.h1
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              className="manga-title"
              style={{
                margin: '0 0 0.5rem',
                fontSize: 'clamp(3.2rem, 7.5vw, 5.4rem)',
                color: '#FFD600',
                lineHeight: 0.92,
              }}
            >
              CRUSH{' '}
              <span
                style={{
                  color: '#FFFFFF',
                  textShadow: '4px 4px 0 #FF1E7A, 7px 7px 0 #000',
                }}
              >
                2027
              </span>
            </motion.h1>

            <p
              style={{
                margin: '0 0 1.15rem',
                fontSize: 'clamp(0.98rem, 1.5vw, 1.15rem)',
                lineHeight: 1.5,
                color: '#E9D5FF',
                fontWeight: 600,
                maxWidth: '540px',
              }}
            >
              Awaken your daily Stand habits, turn up the King of Pop, and build unstoppable
              momentum into 2027. Every checked habit charges your Star Power.
            </p>

            {/* PULSING NEON EQUALIZER VISUALIZER BARS */}
            <div
              className="manga-panel"
              style={{
                padding: '0.75rem 1rem',
                marginBottom: '1.25rem',
                background: 'rgba(11, 7, 20, 0.85)',
                borderWidth: '3px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '0.5rem',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  color: '#C4B5FD',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <motion.span
                    animate={{ rotate: groovePlaying ? 360 : 0 }}
                    transition={
                      groovePlaying
                        ? { duration: 2.2, repeat: Infinity, ease: 'linear' }
                        : { duration: 0.2 }
                    }
                    style={{ display: 'inline-flex', alignItems: 'center' }}
                  >
                    <Disc3 size={15} color="#FFD600" />
                  </motion.span>
                  <span>
                    {localMedia
                      ? `LOCAL STAGE: ${localMedia.name}`
                      : activeClip
                        ? `ON DECK: ${activeClip.title.toUpperCase()} — ${activeClip.vibeTag}`
                        : 'SOUNDTRACK READY'}
                  </span>
                </span>
                <span style={{ color: groovePlaying ? '#22C55E' : '#00F0FF' }}>
                  {groovePlaying ? '118 BPM LIVE' : 'STAGE EQ'}
                </span>
              </div>

              <div
                aria-hidden="true"
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: '5px',
                  height: '38px',
                }}
              >
                {EQ_BAR_COLORS.map((color, idx) => {
                  const baseDuration = groovePlaying
                    ? 0.42 + (idx % 5) * 0.11
                    : 0.95 + (idx % 4) * 0.22;
                  const delay = (idx * 0.07) % 0.7;
                  return (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        height: '100%',
                        backgroundColor: color,
                        border: '1px solid #000',
                        boxShadow: `0 0 8px ${color}66`,
                        transformOrigin: 'bottom',
                        animation: `eqBounce ${baseDuration}s ease-in-out ${delay}s infinite`,
                        opacity: groovePlaying || localMedia ? 1 : 0.72,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* PROMINENT GOLDEN CINEMA MODE CTA + SOUNDTRACK TOGGLES */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenCinema}
                className="manga-btn manga-btn-gold"
                style={{
                  padding: '0.95rem 1.45rem',
                  fontSize: '0.98rem',
                  boxShadow: '6px 6px 0 #000, 0 0 24px rgba(255, 214, 0, 0.35)',
                }}
              >
                <Film size={20} strokeWidth={2.5} />
                <span>LAUNCH VISION MOVIE (CINEMA MODE)</span>
              </motion.button>

              <button
                type="button"
                onClick={onToggleGroove}
                className={`manga-btn ${groovePlaying ? 'manga-btn-magenta' : 'manga-btn-cyan'}`}
                style={{ padding: '0.85rem 1.1rem', fontSize: '0.85rem' }}
                aria-pressed={groovePlaying}
              >
                <Music size={17} />
                <span>{groovePlaying ? 'STOP 80S GROOVE' : '80S FUNK GROOVE'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleSfx}
                className="manga-btn manga-btn-dark"
                style={{
                  padding: '0.85rem 1rem',
                  fontSize: '0.85rem',
                  borderColor: sfxEnabled ? '#FFD600' : '#000',
                  color: sfxEnabled ? '#FFD600' : '#94A3B8',
                }}
                aria-pressed={sfxEnabled}
              >
                {sfxEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
                <span>{sfxEnabled ? 'SFX: ON' : 'SFX: MUTED'}</span>
              </button>
            </div>
          </div>

          {/* RIGHT: MICHAEL JACKSON MUSIC VIDEO CLIP DECK */}
          <div
            className="manga-panel-gold"
            style={{
              minWidth: 0,
              overflow: 'hidden',
              padding: '0.95rem',
              background: 'rgba(11, 7, 20, 0.95)',
            }}
          >
            {/* Deck Header */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                marginBottom: '0.7rem',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    color: activeClip?.accentColor ?? '#FFD600',
                    textTransform: 'uppercase',
                  }}
                >
                  {localMedia ? 'CUSTOM LOCAL MEDIA DECK' : `MJ CLIP DECK // ${activeClip?.vibeTag}`}
                </div>
                <div
                  className="manga-heading"
                  style={{ fontSize: '1.1rem', color: '#FFFFFF' }}
                >
                  {localMedia ? localMedia.name : activeClip?.title}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <a
                  href={youtubeWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="manga-btn manga-btn-dark"
                  style={{
                    padding: '0.42rem 0.7rem',
                    fontSize: '0.72rem',
                    textDecoration: 'none',
                    color: '#00F0FF',
                    borderColor: '#00F0FF',
                  }}
                >
                  <ExternalLink size={13} />
                  <span>Open on YouTube</span>
                </a>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*,audio/*"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  aria-label="Load Local Video or Audio"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="manga-btn manga-btn-dark"
                  style={{
                    padding: '0.42rem 0.7rem',
                    fontSize: '0.72rem',
                    borderColor: '#FFD600',
                    color: '#FFD600',
                  }}
                >
                  <Upload size={13} />
                  <span>Load Local Video / Audio</span>
                </button>

                {localMedia && (
                  <button
                    type="button"
                    onClick={onClearLocalMedia}
                    className="manga-btn manga-btn-magenta"
                    style={{ padding: '0.42rem 0.65rem', fontSize: '0.72rem' }}
                    aria-label="Clear local media"
                  >
                    <X size={13} />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            {/* Video / Audio Player Stage */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16 / 9',
                backgroundColor: '#05030A',
                border: '3px solid #000',
                boxShadow: '4px 4px 0 #000',
                overflow: 'hidden',
                marginBottom: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {localMedia ? (
                localMedia.kind === 'video' ? (
                  <video
                    src={localMedia.url}
                    controls
                    autoPlay
                    loop
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.9rem',
                      background:
                        'radial-gradient(circle at center, rgba(255, 30, 122, 0.25), #0B0714 75%)',
                    }}
                  >
                    <Disc3 size={52} color="#FFD600" />
                    <div
                      style={{
                        fontWeight: 800,
                        fontSize: '0.95rem',
                        color: '#FFFFFF',
                        textAlign: 'center',
                        wordBreak: 'break-word',
                      }}
                    >
                      {localMedia.name}
                    </div>
                    <audio
                      src={localMedia.url}
                      controls
                      autoPlay
                      loop
                      style={{ width: '100%', maxWidth: '380px' }}
                    />
                  </div>
                )
              ) : (
                <iframe
                  key={activeClip?.id}
                  src={youtubeEmbedSrc}
                  title={`Michael Jackson - ${activeClip?.title ?? 'Clip'}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 0,
                    display: 'block',
                  }}
                />
              )}
            </div>

            {/* Subtitle */}
            {activeClip && !localMedia && (
              <div
                style={{
                  fontSize: '0.82rem',
                  color: '#C4B5FD',
                  marginBottom: '0.7rem',
                  fontWeight: 600,
                }}
              >
                &ldquo;{activeClip.subtitle}&rdquo;
              </div>
            )}

            {/* 5 MJ Clip Selector Pills */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              {clips.map((clip) => {
                const isActive = clip.id === activeClip?.id;
                return (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => onSelectClip(clip.id)}
                    className="manga-btn"
                    style={{
                      padding: '0.45rem 0.7rem',
                      fontSize: '0.74rem',
                      background: isActive ? clip.accentColor : '#1B1136',
                      color: isActive ? '#0B0714' : '#F8FAFC',
                      borderColor: isActive ? '#000' : clip.accentColor,
                      boxShadow: isActive
                        ? `4px 4px 0 #000, 0 0 14px ${clip.accentColor}66`
                        : '3px 3px 0 #000',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      maxWidth: '100%',
                      flexWrap: 'wrap',
                    }}
                  >
                    <Play
                      size={12}
                      fill={isActive ? '#0B0714' : clip.accentColor}
                      color={isActive ? '#0B0714' : clip.accentColor}
                    />
                    <span>{clip.title}</span>
                    <span
                      style={{
                        fontSize: '0.64rem',
                        padding: '0.1rem 0.35rem',
                        backgroundColor: isActive ? '#0B0714' : 'rgba(0,0,0,0.55)',
                        color: clip.accentColor,
                        border: `1px solid ${clip.accentColor}`,
                        letterSpacing: '0.05em',
                      }}
                    >
                      {clip.vibeTag}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroStage;
