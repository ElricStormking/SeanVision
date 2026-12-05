import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Award, Flame, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { StandRadarProps } from '../types';
import { getStreak } from '../utils/storage';

type StandRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

const RANK_COLORS: Record<StandRank, { bg: string; fg: string; glow: string }> = {
  S: { bg: '#FFD600', fg: '#0B0714', glow: 'rgba(255, 214, 0, 0.55)' },
  A: { bg: '#FF1E7A', fg: '#FFFFFF', glow: 'rgba(255, 30, 122, 0.5)' },
  B: { bg: '#00F0FF', fg: '#0B0714', glow: 'rgba(0, 240, 255, 0.45)' },
  C: { bg: '#A855F7', fg: '#FFFFFF', glow: 'rgba(168, 85, 247, 0.45)' },
  D: { bg: '#22C55E', fg: '#0B0714', glow: 'rgba(34, 197, 94, 0.4)' },
  E: { bg: '#3B2B5E', fg: '#D8CCF0', glow: 'rgba(120, 100, 160, 0.25)' },
};

const RING_LABELS: Array<{ ratio: number; rank: StandRank }> = [
  { ratio: 0.2, rank: 'E' },
  { ratio: 0.4, rank: 'D' },
  { ratio: 0.6, rank: 'C' },
  { ratio: 0.8, rank: 'B' },
  { ratio: 1.0, rank: 'A' },
];

function scoreToRank(score: number): StandRank {
  if (score >= 90) return 'S';
  if (score >= 75) return 'A';
  if (score >= 55) return 'B';
  if (score >= 35) return 'C';
  if (score >= 15) return 'D';
  return 'E';
}

function getPolygonPoints(
  centerX: number,
  centerY: number,
  radius: number,
  count: number,
  ratios?: number[]
): string {
  return Array.from({ length: count }, (_, idx) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    const r = radius * (ratios ? ratios[idx] : 1);
    const x = centerX + Math.cos(angle) * r;
    const y = centerY + Math.sin(angle) * r;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(' ');
}

export function StandRadar({
  habits,
  completedTodayIds,
  habitLog,
}: StandRadarProps) {
  const completedSet = useMemo(
    () => new Set(completedTodayIds),
    [completedTodayIds]
  );

  const statItems = useMemo(() => {
    return habits.map((habit) => {
      const doneToday = completedSet.has(habit.id);
      const streak = getStreak(habit.id, habitLog);
      // Score out of 100: today's completion gives +55, streak up to 5 days adds +45 (9 per day)
      const todayScore = doneToday ? 55 : 0;
      const streakScore = Math.min(45, streak * 9);
      const totalScore = Math.min(100, todayScore + streakScore);
      const rank = scoreToRank(totalScore);
      // Minimum visual radius ratio 0.16 so the polygon always stays legible
      const visualRatio = Math.max(0.16, totalScore / 100);

      return {
        habit,
        doneToday,
        streak,
        totalScore,
        rank,
        visualRatio,
      };
    });
  }, [habits, completedSet, habitLog]);

  const overallScore = useMemo(() => {
    if (statItems.length === 0) return 0;
    const sum = statItems.reduce((acc, item) => acc + item.totalScore, 0);
    return Math.round(sum / statItems.length);
  }, [statItems]);

  const totalStreakSum = useMemo(
    () => statItems.reduce((acc, item) => acc + item.streak, 0),
    [statItems]
  );

  const overallRank = scoreToRank(overallScore);
  const overallStyle = RANK_COLORS[overallRank];

  const cx = 190;
  const cy = 180;
  const maxRadius = 116;
  const axisCount = Math.max(3, statItems.length);

  const activePolygonPoints = useMemo(() => {
    if (statItems.length === 0) {
      return getPolygonPoints(cx, cy, maxRadius * 0.2, 5);
    }
    return getPolygonPoints(
      cx,
      cy,
      maxRadius,
      statItems.length,
      statItems.map((s) => s.visualRatio)
    );
  }, [statItems]);

  return (
    <section
      className="hv-radar-panel"
      aria-label="2027 Stand Stat Radar"
    >
      <style>{`
        .hv-radar-panel {
          position: relative;
          background: linear-gradient(155deg, #190D33 0%, #0B0714 100%);
          border: 3px solid #000;
          box-shadow: 7px 7px 0 #000;
          padding: 18px;
          overflow: hidden;
          color: #fff;
        }
        .hv-radar-halftone {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(255, 214, 0, 0.08) 1px, transparent 1px);
          background-size: 12px 12px;
          pointer-events: none;
        }
        .hv-radar-layout {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .hv-radar-svg-wrap {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at center, rgba(42, 8, 69, 0.72) 0%, rgba(11, 7, 20, 0.9) 72%);
          border: 3px solid #000;
          box-shadow: 5px 5px 0 #000;
          padding: 14px 10px 10px;
        }
        .hv-overall-crest {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 14px 16px;
          background: #120B24;
          border: 3px solid #000;
          box-shadow: 5px 5px 0 #000;
          margin-bottom: 14px;
        }
        .hv-rank-badge-lg {
          min-width: 58px;
          height: 58px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 3px solid #000;
          box-shadow: 4px 4px 0 #000;
          font-family: 'Bangers', 'Syne', sans-serif;
          font-size: 2.3rem;
          line-height: 1;
          transform: rotate(-4deg);
        }
        .hv-stat-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .hv-stat-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 10px 12px;
          background: rgba(11, 7, 20, 0.85);
          border: 2.5px solid #000;
          box-shadow: 3px 3px 0 #000;
        }
        .hv-rank-pill {
          min-width: 34px;
          height: 34px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 2.5px solid #000;
          box-shadow: 2px 2px 0 #000;
          font-family: 'Bangers', 'Syne', sans-serif;
          font-size: 1.35rem;
          line-height: 1;
        }
      `}</style>

      <div className="hv-radar-halftone" />

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '18px',
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              background: '#00F0FF',
              color: '#0B0714',
              border: '2px solid #000',
              boxShadow: '3px 3px 0 #000',
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800,
              fontSize: '0.7rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              marginBottom: '6px',
            }}
          >
            <Sparkles size={13} />
            <span>STAND PARAMETERS // 2027</span>
          </div>
          <h2
            style={{
              margin: 0,
              fontFamily: "'Bangers', 'Syne', sans-serif",
              fontSize: 'clamp(1.75rem, 3vw, 2.4rem)',
              letterSpacing: '0.05em',
              lineHeight: 1,
              textShadow: '3px 3px 0 #000',
            }}
          >
            STAND STAT PENTAGON RADAR
          </h2>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: "'Syne', sans-serif",
            fontWeight: 800,
            fontSize: '0.82rem',
            color: '#E2D9F3',
            padding: '7px 12px',
            background: '#0B0714',
            border: '2.5px solid #000',
            boxShadow: '3px 3px 0 #000',
          }}
        >
          <Flame size={16} color="#FFD600" fill="#FFD600" />
          <span>COMBINED STREAK POWER: {totalStreakSum} DAYS</span>
        </div>
      </div>

      <div className="hv-radar-layout">
        {/* Left: SVG Pentagon Chart */}
        <div className="hv-radar-svg-wrap">
          <svg
            viewBox="-16 -6 412 372"
            width="100%"
            style={{ maxWidth: '390px', overflow: 'visible' }}
            role="img"
            aria-label={`Stand Radar Chart with overall rank ${overallRank}`}
          >
            <defs>
              <radialGradient id="hvRadarFill" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#FFD600" stopOpacity="0.82" />
                <stop offset="55%" stopColor="#FF1E7A" stopOpacity="0.58" />
                <stop offset="100%" stopColor="#00F0FF" stopOpacity="0.45" />
              </radialGradient>
              <filter id="hvRadarGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Outer decorative JoJo Stand circle */}
            <circle
              cx={cx}
              cy={cy}
              r={maxRadius + 16}
              fill="none"
              stroke="rgba(255, 214, 0, 0.25)"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <circle
              cx={cx}
              cy={cy}
              r={maxRadius}
              fill="none"
              stroke="rgba(168, 85, 247, 0.45)"
              strokeWidth="1.5"
            />

            {/* Concentric Golden / Purple Pentagon Rings */}
            {RING_LABELS.map((ring, idx) => {
              const pts = getPolygonPoints(
                cx,
                cy,
                maxRadius * ring.ratio,
                axisCount
              );
              const isGoldRing = idx % 2 === 1 || idx === RING_LABELS.length - 1;
              return (
                <g key={ring.rank}>
                  <polygon
                    points={pts}
                    fill={
                      idx === RING_LABELS.length - 1
                        ? 'rgba(42, 8, 69, 0.45)'
                        : 'none'
                    }
                    stroke={
                      isGoldRing
                        ? 'rgba(255, 214, 0, 0.55)'
                        : 'rgba(168, 85, 247, 0.5)'
                    }
                    strokeWidth={idx === RING_LABELS.length - 1 ? 2 : 1.25}
                  />
                  <text
                    x={cx + 5}
                    y={cy - maxRadius * ring.ratio + 11}
                    fill="rgba(255, 214, 0, 0.78)"
                    fontSize="10"
                    fontWeight="800"
                    fontFamily="Syne, sans-serif"
                  >
                    {ring.rank}
                  </text>
                </g>
              );
            })}

            {/* Radial Axes */}
            {statItems.map((item, idx) => {
              const angle =
                (Math.PI * 2 * idx) / statItems.length - Math.PI / 2;
              const endX = cx + Math.cos(angle) * maxRadius;
              const endY = cy + Math.sin(angle) * maxRadius;
              const labelDist = maxRadius + 30;
              const lx = cx + Math.cos(angle) * labelDist;
              const ly = cy + Math.sin(angle) * labelDist;

              const textAnchor =
                Math.abs(Math.cos(angle)) < 0.25
                  ? 'middle'
                  : Math.cos(angle) > 0
                    ? 'start'
                    : 'end';

              return (
                <g key={item.habit.id}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={endX}
                    y2={endY}
                    stroke="rgba(255, 214, 0, 0.45)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor={textAnchor}
                    dominantBaseline="middle"
                    fill={item.doneToday ? '#FFD600' : '#E2D9F3'}
                    fontSize="11.5"
                    fontWeight="800"
                    fontFamily="Syne, sans-serif"
                    letterSpacing="0.08em"
                  >
                    {item.habit.standStat}
                  </text>
                  <text
                    x={lx}
                    y={ly + 14}
                    textAnchor={textAnchor}
                    dominantBaseline="middle"
                    fill={RANK_COLORS[item.rank].bg}
                    fontSize="12"
                    fontWeight="900"
                    fontFamily="Bangers, sans-serif"
                    letterSpacing="0.06em"
                  >
                    RANK {item.rank}
                  </text>
                </g>
              );
            })}

            {/* Animated Stand Stat Polygon */}
            <motion.polygon
              initial={false}
              animate={{ points: activePolygonPoints }}
              transition={{ type: 'spring', stiffness: 180, damping: 20 }}
              fill="url(#hvRadarFill)"
              stroke="#FFD600"
              strokeWidth="3"
              strokeLinejoin="round"
              filter="url(#hvRadarGlow)"
            />

            {/* Animated Vertex Dots */}
            {statItems.map((item, idx) => {
              const angle =
                (Math.PI * 2 * idx) / statItems.length - Math.PI / 2;
              const px = cx + Math.cos(angle) * maxRadius * item.visualRatio;
              const py = cy + Math.sin(angle) * maxRadius * item.visualRatio;

              return (
                <motion.circle
                  key={`dot-${item.habit.id}`}
                  initial={false}
                  animate={{ cx: px, cy: py }}
                  transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                  r={item.doneToday ? 6 : 4.5}
                  fill={item.habit.accentColor}
                  stroke="#000"
                  strokeWidth="2"
                />
              );
            })}
          </svg>
        </div>

        {/* Right: Overall 2027 Stand Rank + Per-Stat Breakdown */}
        <div>
          <div className="hv-overall-crest">
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontFamily: "'Syne', sans-serif",
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  color: '#00F0FF',
                  textTransform: 'uppercase',
                }}
              >
                <Award size={14} />
                <span>2027 STAND RANK</span>
              </div>
              <div
                style={{
                  fontFamily: "'Bangers', sans-serif",
                  fontSize: '1.7rem',
                  letterSpacing: '0.05em',
                  color: '#FFFFFF',
                  marginTop: '2px',
                }}
              >
                SYNC POWER: {overallScore}%
              </div>
              <div
                style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: '0.8rem',
                  color: '#C4B5DC',
                }}
              >
                Complete today&apos;s habits + build 5-day streaks to hit Rank S.
              </div>
            </div>

            <motion.div
              key={overallRank}
              initial={{ scale: 0.75, rotate: -14 }}
              animate={{ scale: 1, rotate: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="hv-rank-badge-lg"
              style={{
                background: overallStyle.bg,
                color: overallStyle.fg,
                boxShadow: `4px 4px 0 #000, 0 0 22px ${overallStyle.glow}`,
              }}
              aria-label={`Overall 2027 Stand Rank ${overallRank}`}
            >
              {overallRank}
            </motion.div>
          </div>

          <div className="hv-stat-list">
            {statItems.map((item) => {
              const rStyle = RANK_COLORS[item.rank];
              return (
                <div key={item.habit.id} className="hv-stat-row">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "'Syne', sans-serif",
                          fontWeight: 800,
                          fontSize: '0.8rem',
                          letterSpacing: '0.08em',
                          color: item.habit.accentColor,
                        }}
                      >
                        {item.habit.standStat}
                      </span>
                      <span
                        style={{
                          fontFamily: "'Plus Jakarta Sans', sans-serif",
                          fontWeight: 700,
                          fontSize: '0.84rem',
                          color: '#FFFFFF',
                        }}
                      >
                        — {item.habit.standName}
                      </span>
                      {item.doneToday && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            padding: '1px 6px',
                            background: '#22C55E',
                            color: '#0B0714',
                            border: '1.5px solid #000',
                            fontFamily: "'Syne', sans-serif",
                            fontWeight: 800,
                            fontSize: '0.62rem',
                          }}
                        >
                          <ShieldCheck size={10} />
                          CRUSHED
                        </span>
                      )}
                    </div>

                    {/* Score bar */}
                    <div
                      style={{
                        marginTop: '6px',
                        height: '8px',
                        background: '#1C1133',
                        border: '1.5px solid #000',
                        overflow: 'hidden',
                      }}
                    >
                      <motion.div
                        initial={false}
                        animate={{ width: `${item.totalScore}%` }}
                        transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                        style={{
                          height: '100%',
                          background: `linear-gradient(90deg, ${item.habit.accentColor}, #FFD600)`,
                        }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        textAlign: 'right',
                        fontFamily: "'Syne', sans-serif",
                        fontSize: '0.72rem',
                        color: '#C4B5DC',
                      }}
                    >
                      <div style={{ fontWeight: 800, color: '#FFD600' }}>
                        {item.streak}d
                      </div>
                      <div>{item.totalScore}pt</div>
                    </div>

                    <div
                      className="hv-rank-pill"
                      style={{
                        background: rStyle.bg,
                        color: rStyle.fg,
                        boxShadow: `2px 2px 0 #000, 0 0 12px ${rStyle.glow}`,
                      }}
                      title={`${item.habit.standStat} Rank ${item.rank}`}
                    >
                      {item.rank === 'S' ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
                          S<Star size={10} fill="currentColor" />
                        </span>
                      ) : (
                        item.rank
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default StandRadar;
