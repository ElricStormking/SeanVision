import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Disc3,
  ExternalLink,
  Film,
  Music,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { CinemaModeProps } from '../types';

const SLIDE_DURATION_MS = 6000;

export function CinemaMode({
  isOpen,
  onClose,
  cards,
  habits,
  completedTodayIds,
  activeClip,
  clips,
  onSelectClip,
  localMedia,
  groovePlaying,
  onToggleGroove,
}: CinemaModeProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [deckExpanded, setDeckExpanded] = useState(true);
  const [isCompactLayout, setIsCompactLayout] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 860 : false
  );

  useEffect(() => {
    const handleResize = () => setIsCompactLayout(window.innerWidth < 860);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const safeIndex = cards.length > 0 ? slideIndex % cards.length : 0;
  const currentCard = cards[safeIndex];

  const handleNext = useCallback(() => {
    if (cards.length === 0) return;
    setSlideIndex((prev) => (prev + 1) % cards.length);
  }, [cards.length]);

  const handlePrev = useCallback(() => {
    if (cards.length === 0) return;
    setSlideIndex((prev) => (prev - 1 + cards.length) % cards.length);
  }, [cards.length]);

  useEffect(() => {
    if (!isOpen) return;
    setIsPlaying(true);
    setSlideIndex(0);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, handleNext, handlePrev]);

  useEffect(() => {
    if (!isOpen || !isPlaying || cards.length <= 1) return;
    const interval = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % cards.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(interval);
  }, [isOpen, isPlaying, cards.length, safeIndex]);

  const kenBurnsVariants = [
    { scale: 1.12, x: '-2%', y: '-1.5%' },
    { scale: 1.14, x: '2%', y: '-2%' },
    { scale: 1.12, x: '-1.5%', y: '2%' },
    { scale: 1.15, x: '1.5%', y: '1.5%' },
  ];
  const targetMotion = kenBurnsVariants[safeIndex % kenBurnsVariants.length];

  const youtubeCinemaSrc = `https://www.youtube.com/embed/${activeClip.youtubeId}?start=${activeClip.startSeconds}&end=${activeClip.endSeconds}&autoplay=1&rel=0&modestbranding=1`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="CRUSH 2027 Vision Movie Cinema Mode"
          data-testid="cinema-mode-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            backgroundColor: '#07040E',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* TOP THEATRICAL HEADER & SLIDE CONTROLS */}
          <header
            style={{
              position: 'relative',
              zIndex: 10,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              padding: '0.75rem 1.15rem',
              background: 'rgba(11, 7, 20, 0.94)',
              borderBottom: '3px solid #FFD600',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span
                className="manga-badge"
                style={{ backgroundColor: '#FFD600', color: '#0B0714' }}
              >
                <Film size={14} />
                <span>VISION MOVIE // CINEMA MODE</span>
              </span>

              {cards.length > 0 && (
                <span
                  className="manga-heading"
                  style={{
                    fontSize: '0.82rem',
                    color: '#00F0FF',
                    letterSpacing: '0.08em',
                  }}
                >
                  SLIDE {safeIndex + 1} / {cards.length}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handlePrev}
                disabled={cards.length <= 1}
                className="manga-btn manga-btn-dark"
                style={{ padding: '0.45rem 0.7rem', fontSize: '0.78rem' }}
                aria-label="Previous vision slide"
              >
                <ChevronLeft size={16} />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                className={`manga-btn ${isPlaying ? 'manga-btn-cyan' : 'manga-btn-gold'}`}
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.78rem' }}
                aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
              >
                {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={cards.length <= 1}
                className="manga-btn manga-btn-dark"
                style={{ padding: '0.45rem 0.7rem', fontSize: '0.78rem' }}
                aria-label="Next vision slide"
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => setDeckExpanded((prev) => !prev)}
                className="manga-btn manga-btn-dark"
                style={{
                  padding: '0.45rem 0.75rem',
                  fontSize: '0.76rem',
                  borderColor: '#A855F7',
                  color: '#E9D5FF',
                }}
              >
                <Music size={14} />
                <span>{deckExpanded ? 'Hide Deck' : 'Show Deck'}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="manga-btn manga-btn-magenta"
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.78rem' }}
                aria-label="Close Cinema Mode"
              >
                <X size={16} />
                <span>Close (ESC)</span>
              </button>
            </div>
          </header>

          {/* MAIN CINEMA STAGE + SOUNDTRACK DECK */}
          <div
            style={{
              flex: 1,
              minHeight: 0,
              position: 'relative',
              display: 'grid',
              gridTemplateColumns:
                deckExpanded && !isCompactLayout
                  ? 'minmax(0, 1fr) minmax(290px, 360px)'
                  : 'minmax(0, 1fr)',
              gridTemplateRows:
                deckExpanded && isCompactLayout ? 'minmax(240px, 1fr) auto' : 'minmax(0, 1fr)',
              overflow: 'hidden',
            }}
          >
            {/* MAIN VISION CANVAS */}
            <div
              style={{
                position: 'relative',
                minHeight: 0,
                overflow: 'hidden',
                backgroundColor: '#0B0714',
                display: 'flex',
                alignItems: 'flex-end',
              }}
            >
              {/* Slide Progress Bar at Top */}
              {cards.length > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    top: '0.75rem',
                    left: '1.15rem',
                    right: '1.15rem',
                    zIndex: 8,
                    display: 'flex',
                    gap: '0.4rem',
                  }}
                >
                  {cards.map((card, idx) => {
                    const isPast = idx < safeIndex;
                    const isCurrent = idx === safeIndex;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        aria-label={`Jump to slide ${idx + 1}: ${card.title}`}
                        onClick={() => setSlideIndex(idx)}
                        style={{
                          flex: 1,
                          height: '7px',
                          padding: 0,
                          border: '1px solid #000',
                          backgroundColor: 'rgba(255, 255, 255, 0.2)',
                          cursor: 'pointer',
                          overflow: 'hidden',
                          position: 'relative',
                        }}
                      >
                        {isPast && (
                          <div
                            style={{
                              width: '100%',
                              height: '100%',
                              backgroundColor: '#FFD600',
                            }}
                          />
                        )}
                        {isCurrent && (
                          <motion.div
                            key={`${card.id}-${safeIndex}-${isPlaying ? 'play' : 'pause'}`}
                            initial={{ width: '0%' }}
                            animate={{ width: isPlaying ? '100%' : '35%' }}
                            transition={{
                              duration: isPlaying ? SLIDE_DURATION_MS / 1000 : 0.2,
                              ease: 'linear',
                            }}
                            style={{
                              height: '100%',
                              backgroundColor: currentCard?.accentColor || '#FFD600',
                            }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Ken Burns Slide Visual */}
              {currentCard ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${currentCard.id}-${safeIndex}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      overflow: 'hidden',
                    }}
                  >
                    {!failedImages[currentCard.id] && currentCard.imageUrl ? (
                      <motion.img
                        src={currentCard.imageUrl}
                        alt={currentCard.title}
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [currentCard.id]: true,
                          }))
                        }
                        initial={{ scale: 1.0, x: '0%', y: '0%' }}
                        animate={targetMotion}
                        transition={{ duration: 6.2, ease: 'easeInOut' }}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'center 18%',
                          filter: 'contrast(1.08) saturate(1.15)',
                        }}
                      />
                    ) : (
                      <motion.div
                        initial={{ scale: 1 }}
                        animate={{ scale: 1.08 }}
                        transition={{ duration: 6, ease: 'easeInOut' }}
                        style={{
                          width: '100%',
                          height: '100%',
                          background: `radial-gradient(circle at 30% 30%, ${currentCard.accentColor}55, #1B1136 55%, #0B0714 100%)`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Sparkles size={110} color={currentCard.accentColor} opacity={0.45} />
                      </motion.div>
                    )}

                    {/* Dramatic Vignette + Comic Speed Lines + Halftone */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(180deg, rgba(11,7,20,0.45) 0%, rgba(11,7,20,0.18) 38%, rgba(11,7,20,0.92) 88%, #0B0714 100%)',
                        pointerEvents: 'none',
                      }}
                    />
                    <div
                      className="manga-speedlines-gold"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        opacity: 0.45,
                        pointerEvents: 'none',
                      }}
                    />
                    <div
                      className="manga-halftone-dark"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        opacity: 0.4,
                        pointerEvents: 'none',
                      }}
                    />
                  </motion.div>
                </AnimatePresence>
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '2rem',
                    textAlign: 'center',
                  }}
                >
                  <div>
                    <h2 className="manga-title" style={{ color: '#FFD600', fontSize: '2.5rem' }}>
                      NO VISION CARDS YET
                    </h2>
                    <p style={{ color: '#C4B5FD' }}>
                      Add a 2027 Vision Card on the board to launch your movie!
                    </p>
                  </div>
                </div>
              )}

              {/* Giant Manga SFX Overlays */}
              {currentCard && (
                <>
                  <motion.div
                    key={`sfx-${currentCard.id}-${safeIndex}`}
                    initial={{ scale: 0.5, opacity: 0, rotate: -14 }}
                    animate={{ scale: 1, opacity: 0.95, rotate: -8 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                    className="manga-sfx manga-sfx-gold"
                    style={{
                      position: 'absolute',
                      top: '2.2rem',
                      right: '1.5rem',
                      fontSize: 'clamp(2.2rem, 5vw, 4.4rem)',
                      zIndex: 6,
                    }}
                  >
                    {currentCard.sfx || 'ゴゴゴゴ'}
                  </motion.div>

                  <div
                    aria-hidden="true"
                    className="manga-sfx manga-sfx-cyan"
                    style={{
                      position: 'absolute',
                      top: '2.2rem',
                      left: '1.35rem',
                      fontSize: 'clamp(1.2rem, 2.5vw, 2rem)',
                      zIndex: 6,
                      opacity: 0.8,
                    }}
                  >
                    ゴゴゴゴ
                  </div>
                </>
              )}

              {/* Dramatic Goal Title & Quote Reveal */}
              {currentCard && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`caption-${currentCard.id}-${safeIndex}`}
                    initial={{ opacity: 0, y: 26 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.45 }}
                    style={{
                      position: 'relative',
                      zIndex: 7,
                      width: '100%',
                      padding: 'clamp(1.25rem, 3vw, 2.5rem)',
                      maxWidth: '920px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '0.6rem',
                        marginBottom: '0.65rem',
                      }}
                    >
                      <span
                        className="manga-badge"
                        style={{
                          backgroundColor: currentCard.accentColor || '#FFD600',
                          color: '#0B0714',
                        }}
                      >
                        {currentCard.category}
                      </span>
                      <span
                        className="manga-badge"
                        style={{
                          backgroundColor: '#1B1136',
                          color: '#FFD600',
                          borderColor: '#FFD600',
                        }}
                      >
                        TARGET: {currentCard.targetDate || '2027'}
                      </span>
                    </div>

                    <h2
                      className="manga-title"
                      style={{
                        margin: '0 0 0.65rem',
                        fontSize: 'clamp(2rem, 4.8vw, 3.8rem)',
                        color: '#FFFFFF',
                        textShadow: `4px 4px 0 #000, 0 0 28px ${currentCard.accentColor}88`,
                      }}
                    >
                      {currentCard.title}
                    </h2>

                    <div
                      className="manga-panel"
                      style={{
                        display: 'inline-block',
                        padding: '0.75rem 1.15rem',
                        borderColor: currentCard.accentColor || '#FFD600',
                        backgroundColor: 'rgba(11, 7, 20, 0.88)',
                      }}
                    >
                      <p
                        style={{
                          margin: 0,
                          fontSize: 'clamp(0.95rem, 1.7vw, 1.25rem)',
                          fontWeight: 700,
                          color: '#F8FAFC',
                          lineHeight: 1.45,
                        }}
                      >
                        &ldquo;{currentCard.quote}&rdquo;
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* SOUNDTRACK DECK SIDEBAR */}
            {deckExpanded && (
              <aside
                aria-label="Cinema Soundtrack Deck"
                style={{
                  backgroundColor: '#120B24',
                  borderLeft: isCompactLayout ? 'none' : '4px solid #000',
                  borderTop: isCompactLayout ? '4px solid #000' : 'none',
                  maxHeight: isCompactLayout ? '38vh' : undefined,
                  padding: '0.95rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.85rem',
                  overflowY: 'auto',
                  zIndex: 8,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        letterSpacing: '0.08em',
                        color: activeClip.accentColor,
                      }}
                    >
                      SOUNDTRACK DECK
                    </div>
                    <div className="manga-heading" style={{ fontSize: '1.05rem', color: '#FFF' }}>
                      {localMedia ? localMedia.name : activeClip.title}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onToggleGroove}
                    className={`manga-btn ${groovePlaying ? 'manga-btn-magenta' : 'manga-btn-cyan'}`}
                    style={{ padding: '0.4rem 0.65rem', fontSize: '0.72rem' }}
                  >
                    <Music size={13} />
                    <span>{groovePlaying ? 'Groove ON' : '80s Groove'}</span>
                  </button>
                </div>

                {/* Active Media Player */}
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '16 / 9',
                    backgroundColor: '#05030A',
                    border: '3px solid #000',
                    boxShadow: '4px 4px 0 #000',
                    overflow: 'hidden',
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
                          padding: '0.75rem',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.5rem',
                        }}
                      >
                        <Disc3 size={34} color="#FFD600" />
                        <audio src={localMedia.url} controls autoPlay loop style={{ width: '100%' }} />
                      </div>
                    )
                  ) : (
                    <iframe
                      key={activeClip.id}
                      src={youtubeCinemaSrc}
                      title={`Cinema MJ Soundtrack - ${activeClip.title}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      style={{ width: '100%', height: '100%', border: 0 }}
                    />
                  )}
                </div>

                {!localMedia && (
                  <a
                    href={`https://www.youtube.com/watch?v=${activeClip.youtubeId}&t=${activeClip.startSeconds}s`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.75rem',
                      color: '#00F0FF',
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    <ExternalLink size={13} />
                    <span>Open &ldquo;{activeClip.title}&rdquo; on YouTube</span>
                  </a>
                )}

                {/* Track Switcher */}
                <div>
                  <div
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      letterSpacing: '0.08em',
                      color: '#C4B5FD',
                      marginBottom: '0.45rem',
                    }}
                  >
                    SWITCH MJ SOUNDTRACK
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {clips.map((clip) => {
                      const isActive = clip.id === activeClip.id;
                      return (
                        <button
                          key={clip.id}
                          type="button"
                          onClick={() => onSelectClip(clip.id)}
                          className="manga-btn"
                          style={{
                            width: '100%',
                            justifyContent: 'space-between',
                            padding: '0.5rem 0.7rem',
                            fontSize: '0.76rem',
                            background: isActive ? clip.accentColor : '#1B1136',
                            color: isActive ? '#0B0714' : '#F8FAFC',
                            borderColor: isActive ? '#000' : clip.accentColor,
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Play size={12} />
                            <span>{clip.title}</span>
                          </span>
                          <span style={{ fontSize: '0.65rem', opacity: 0.9 }}>{clip.vibeTag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>
            )}
          </div>

          {/* LIVE 2027 HABIT MISSION TICKER */}
          <footer
            aria-label="Live 2027 Habit Mission Ticker"
            style={{
              position: 'relative',
              zIndex: 10,
              backgroundColor: '#0B0714',
              borderTop: '3px solid #FFD600',
              padding: '0.5rem 0.95rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <span
              className="manga-badge"
              style={{
                backgroundColor: '#2A0845',
                color: '#FFD600',
                borderColor: '#FFD600',
                flexShrink: 0,
                padding: '0.2rem 0.55rem',
                fontSize: '0.7rem',
              }}
            >
              TODAY&apos;S STAND MISSIONS ({completedTodayIds.length}/{habits.length})
            </span>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.42rem',
                flexWrap: 'wrap',
              }}
            >
              {habits.map((habit) => {
                const isDone = completedTodayIds.includes(habit.id);
                return (
                  <div
                    key={habit.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.25rem 0.52rem',
                      backgroundColor: isDone ? 'rgba(34, 197, 94, 0.16)' : '#1B1136',
                      border: `2px solid ${isDone ? '#22C55E' : habit.accentColor}`,
                      boxShadow: '2px 2px 0 #000',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {isDone ? (
                      <CheckCircle2 size={13} color="#22C55E" />
                    ) : (
                      <CircleDot size={13} color={habit.accentColor} />
                    )}
                    <span
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        color: '#FFFFFF',
                      }}
                    >
                      {habit.title}
                    </span>
                    <span
                      style={{
                        fontSize: '0.62rem',
                        fontWeight: 900,
                        padding: '0.08rem 0.32rem',
                        backgroundColor: isDone ? '#22C55E' : '#FFD600',
                        color: '#0B0714',
                        letterSpacing: '0.06em',
                      }}
                    >
                      {isDone ? 'DONE' : 'NEXT'}
                    </span>
                  </div>
                );
              })}
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default CinemaMode;
