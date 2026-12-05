import { ChangeEvent, FormEvent, MouseEvent, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Clapperboard,
  ImagePlus,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { VisionBoardProps, VisionCard } from '../types';
import { resolveAssetUrl } from '../utils/assets';

const SFX_PRESETS = ['ゴゴゴゴ', 'オラオラ!', 'ドドドド', 'メメタァ', 'ズキュゥゥン'];

const ACCENT_PRESETS = [
  '#FFD600',
  '#00F0FF',
  '#FF1E7A',
  '#A855F7',
  '#22C55E',
];

const DEFAULT_STAGE_ART = resolveAssetUrl('art/hero-stage.png');

const ART_PRESETS = [
  { label: 'Stage Spotlight', path: DEFAULT_STAGE_ART },
  { label: 'Star Focus', path: resolveAssetUrl('art/hero-homework.png') },
  { label: 'Hamon Energy', path: resolveAssetUrl('art/hero-exercise.png') },
  { label: 'Golden Craft', path: resolveAssetUrl('art/hero-skill.png') },
  { label: 'Wisdom Pages', path: resolveAssetUrl('art/hero-books.png') },
];

interface ParallaxCardProps {
  card: VisionCard;
  index: number;
  imageFailed: boolean;
  onImageError: (id: string) => void;
  onUploadFile: (id: string, file: File) => void;
  onDelete: (id: string) => void;
}

function ParallaxVisionCard({
  card,
  index,
  imageFailed,
  onImageError,
  onUploadFile,
  onDelete,
}: ParallaxCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0 });
  const inputId = `hv-upload-${card.id}`;

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 7,
      ry: nx * 7,
      px: -nx * 14,
      py: -ny * 14,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, px: 0, py: 0 });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    onUploadFile(card.id, file);
  };

  const isFeatured = index % 5 === 0;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.25) }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`hv-vision-card ${isFeatured ? 'hv-vision-featured' : ''}`}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        boxShadow: `6px 6px 0 #000, 0 0 22px ${card.accentColor}28`,
      }}
    >
      {/* Artwork Stage with Parallax Shift */}
      <div className="hv-vision-media">
        <div
          className="hv-vision-parallax-layer"
          style={{
            transform: `translate3d(${tilt.px}px, ${tilt.py}px, 0) scale(1.07)`,
          }}
        >
          {!imageFailed && card.imageUrl ? (
            <img
              src={card.imageUrl}
              alt={card.title}
              className="hv-vision-img"
              onError={() => onImageError(card.id)}
            />
          ) : (
            <div
              className="hv-vision-fallback"
              style={{
                background: `radial-gradient(circle at 25% 25%, ${card.accentColor}55, #220B3D 65%, #0B0714 100%)`,
              }}
            >
              <Sparkles size={44} color={card.accentColor} />
              <span
                style={{
                  fontFamily: "'Noto Sans TC', 'Bangers', sans-serif",
                  fontWeight: 900,
                  fontSize: '1.6rem',
                  color: '#FFD600',
                  textShadow: '2px 2px 0 #000',
                }}
              >
                {card.sfx}
              </span>
            </div>
          )}
        </div>

        {/* Halftone + Dramatic Scrim */}
        <div className="hv-vision-halftone" />
        <div className="hv-vision-scrim" />

        {/* Top Badges & Delete */}
        <div className="hv-vision-top-bar">
          <span
            className="hv-vision-category"
            style={{ background: card.accentColor }}
          >
            {card.category}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="hv-vision-date">
              <Calendar size={11} />
              {card.targetDate}
            </span>
            <button
              type="button"
              onClick={() => onDelete(card.id)}
              aria-label={`Delete vision card ${card.title}`}
              className="hv-vision-delete"
              title="Delete card"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Animated Floating SFX Badge */}
        <motion.div
          animate={{ y: [0, -4, 0], rotate: [-6, -3, -6] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="hv-vision-sfx"
          style={{
            borderColor: '#000',
            boxShadow: `3px 3px 0 #000, 0 0 12px ${card.accentColor}55`,
            color: card.accentColor,
          }}
        >
          {card.sfx}
        </motion.div>
      </div>

      {/* Card Content */}
      <div className="hv-vision-body">
        <div>
          <h3 className="hv-vision-title">{card.title}</h3>
          <p className="hv-vision-quote">&ldquo;{card.quote}&rdquo;</p>
        </div>

        <div className="hv-vision-actions">
          <label htmlFor={inputId} className="hv-vision-upload-btn">
            <Upload size={14} />
            <span>Upload Art / Photo</span>
            <input
              id={inputId}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
          </label>
        </div>
      </div>
    </motion.article>
  );
}

export function VisionBoard({
  cards,
  onAddCard,
  onUpdateCardImage,
  onDeleteCard,
  onOpenCinema,
}: VisionBoardProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [showAddForm, setShowAddForm] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('2027 DREAM');
  const [quote, setQuote] = useState('');
  const [sfx, setSfx] = useState(SFX_PRESETS[0]);
  const [accentColor, setAccentColor] = useState(ACCENT_PRESETS[0]);
  const [targetDate, setTargetDate] = useState('2027');
  const [imageUrl, setImageUrl] = useState(DEFAULT_STAGE_ART);
  const [uploadName, setUploadName] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const readFileAsDataUrl = (
    file: File,
    onLoaded: (dataUrl: string) => void
  ) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCardImageUpload = (cardId: string, file: File) => {
    readFileAsDataUrl(file, (dataUrl) => {
      setFailedImages((prev) => {
        const next = { ...prev };
        delete next[cardId];
        return next;
      });
      onUpdateCardImage(cardId, dataUrl);
    });
  };

  const handleNewCardFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadName(file.name);
    readFileAsDataUrl(file, (dataUrl) => {
      setImageUrl(dataUrl);
    });
  };

  const handleSubmitNewCard = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('Give your 2027 Vision Card a bold title.');
      return;
    }

    onAddCard({
      title: trimmedTitle.toUpperCase(),
      category: category.trim().toUpperCase() || '2027 DREAM',
      quote:
        quote.trim() ||
        'Every daily Stand mission brings 2027 closer to reality.',
      sfx: sfx.trim() || 'ゴゴゴゴ',
      imageUrl: imageUrl || DEFAULT_STAGE_ART,
      accentColor,
      targetDate: targetDate.trim() || '2027',
    });

    setTitle('');
    setCategory('2027 DREAM');
    setQuote('');
    setSfx(SFX_PRESETS[0]);
    setAccentColor(ACCENT_PRESETS[0]);
    setTargetDate('2027');
    setImageUrl(DEFAULT_STAGE_ART);
    setUploadName(null);
    setFormError(null);
    setShowAddForm(false);
  };

  return (
    <section
      className="hv-vision-section"
      aria-label="2027 Vision Board Collage"
    >
      <style>{`
        .hv-vision-section {
          position: relative;
          width: 100%;
        }
        .hv-vision-header {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-end;
          justify-content: space-between;
          gap: 14px;
          margin-bottom: 18px;
        }
        .hv-vision-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
        }
        .hv-btn-add {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          background: #00F0FF;
          color: #0B0714;
          border: 3px solid #000;
          box-shadow: 4px 4px 0 #000;
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 0.86rem;
          cursor: pointer;
          transition: transform 0.12s ease, box-shadow 0.12s ease;
        }
        .hv-btn-add:hover {
          transform: translate(-1px, -1px);
          box-shadow: 5px 5px 0 #000;
        }
        .hv-btn-cinema {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          background: linear-gradient(90deg, #FFD600, #FF1E7A);
          color: #0B0714;
          border: 3px solid #000;
          box-shadow: 4px 4px 0 #000;
          font-family: 'Bangers', 'Syne', sans-serif;
          font-size: 1.18rem;
          letter-spacing: 0.06em;
          cursor: pointer;
          transition: transform 0.12s ease, box-shadow 0.12s ease;
        }
        .hv-btn-cinema:hover {
          transform: translate(-1px, -1px);
          box-shadow: 5px 5px 0 #000;
        }
        .hv-add-form-panel {
          background: linear-gradient(155deg, #1E103A 0%, #0E081B 100%);
          border: 3px solid #000;
          box-shadow: 7px 7px 0 #000;
          padding: 20px;
          margin-bottom: 22px;
          color: #fff;
        }
        .hv-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }
        @media (max-width: 720px) {
          .hv-form-grid {
            grid-template-columns: 1fr;
          }
        }
        .hv-vision-grid {
          display: grid;
          grid-template-columns: repeat(12, minmax(0, 1fr));
          gap: 18px;
        }
        .hv-vision-card {
          grid-column: span 4 / span 4;
          position: relative;
          display: flex;
          flex-direction: column;
          background: linear-gradient(160deg, #170E2E 0%, #0B0714 100%);
          border: 3px solid #000;
          overflow: hidden;
          transition: transform 0.14s ease-out, box-shadow 0.2s ease;
          will-change: transform;
        }
        .hv-vision-featured {
          grid-column: span 6 / span 6;
        }
        @media (max-width: 1080px) {
          .hv-vision-card,
          .hv-vision-featured {
            grid-column: span 6 / span 6;
          }
        }
        @media (max-width: 720px) {
          .hv-vision-card,
          .hv-vision-featured {
            grid-column: span 12 / span 12;
          }
        }
        .hv-vision-media {
          position: relative;
          height: 225px;
          overflow: hidden;
          border-bottom: 3px solid #000;
          background: #0D0819;
        }
        .hv-vision-parallax-layer {
          position: absolute;
          inset: -6px;
          transition: transform 0.16s ease-out;
        }
        .hv-vision-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 20%;
          display: block;
        }
        .hv-vision-fallback {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .hv-vision-halftone {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px);
          background-size: 9px 9px;
          pointer-events: none;
        }
        .hv-vision-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(11, 7, 20, 0.22) 0%,
            rgba(11, 7, 20, 0.2) 45%,
            rgba(11, 7, 20, 0.9) 100%
          );
          pointer-events: none;
        }
        .hv-vision-top-bar {
          position: absolute;
          top: 10px;
          left: 10px;
          right: 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          z-index: 3;
        }
        .hv-vision-category {
          padding: 4px 10px;
          color: #0B0714;
          border: 2px solid #000;
          box-shadow: 3px 3px 0 #000;
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .hv-vision-date {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 8px;
          background: #0B0714;
          color: #FFD600;
          border: 2px solid #000;
          box-shadow: 2px 2px 0 #000;
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 0.7rem;
        }
        .hv-vision-delete {
          width: 28px;
          height: 28px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(11, 7, 20, 0.9);
          color: #FF1E7A;
          border: 2px solid #000;
          box-shadow: 2px 2px 0 #000;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .hv-vision-delete:hover {
          background: #FF1E7A;
          color: #FFFFFF;
        }
        .hv-vision-sfx {
          position: absolute;
          left: 12px;
          bottom: 10px;
          z-index: 3;
          padding: 4px 11px;
          background: #0B0714;
          border: 2.5px solid #000;
          font-family: 'Noto Sans TC', 'Bangers', sans-serif;
          font-weight: 900;
          font-size: 1.05rem;
          letter-spacing: 0.04em;
        }
        .hv-vision-body {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          flex: 1;
          padding: 14px 15px 15px;
          gap: 12px;
        }
        .hv-vision-title {
          margin: 0;
          font-family: 'Bangers', 'Syne', sans-serif;
          font-size: 1.38rem;
          letter-spacing: 0.05em;
          line-height: 1.12;
          color: #FFFFFF;
          text-shadow: 2px 2px 0 #000;
        }
        .hv-vision-quote {
          margin: 6px 0 0;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 0.84rem;
          line-height: 1.45;
          color: #C9BBE3;
        }
        .hv-vision-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding-top: 4px;
        }
        .hv-vision-upload-btn {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 8px 12px;
          background: #231142;
          color: #FFD600;
          border: 2.5px solid #000;
          box-shadow: 3px 3px 0 #000;
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 0.76rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .hv-vision-upload-btn:hover {
          background: #FFD600;
          color: #0B0714;
        }
      `}</style>

      <div className="hv-vision-header">
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '4px 12px',
              background: '#FF1E7A',
              color: '#FFFFFF',
              border: '2.5px solid #000',
              boxShadow: '3px 3px 0 #000',
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800,
              fontSize: '0.72rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              marginBottom: '8px',
              transform: 'skewX(-6deg)',
            }}
          >
            <Sparkles size={13} />
            <span>DREAM STAGE COLLAGE</span>
          </div>
          <h2
            style={{
              margin: 0,
              fontFamily: "'Bangers', 'Syne', sans-serif",
              fontSize: 'clamp(1.9rem, 3.4vw, 2.75rem)',
              letterSpacing: '0.05em',
              lineHeight: 1,
              color: '#FFFFFF',
              textShadow: '3px 3px 0 #000',
            }}
          >
            2027 VISION BOARD
          </h2>
        </div>

        <div className="hv-vision-controls">
          <button
            type="button"
            className="hv-btn-add"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            {showAddForm ? <X size={16} /> : <Plus size={16} />}
            <span>
              {showAddForm ? 'Close Form' : '+ Add 2027 Vision Card'}
            </span>
          </button>

          <button
            type="button"
            className="hv-btn-cinema"
            onClick={onOpenCinema}
          >
            <Clapperboard size={18} />
            <span>Play in Cinema Mode</span>
          </button>
        </div>
      </div>

      {/* Inline + Add 2027 Vision Card Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            onSubmit={handleSubmitNewCard}
            className="hv-add-form-panel"
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '14px',
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontFamily: "'Bangers', sans-serif",
                  fontSize: '1.65rem',
                  letterSpacing: '0.05em',
                  color: '#FFD600',
                }}
              >
                CREATE NEW 2027 VISION PANEL
              </h3>
              <span
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  color: '#00F0FF',
                }}
              >
                SAVED LOCALLY TO YOUR STAGE
              </span>
            </div>

            <div className="hv-form-grid">
              <div>
                <label htmlFor="hv-vb-title" className="hv-field-label">
                  Vision Title *
                </label>
                <input
                  id="hv-vb-title"
                  type="text"
                  className="hv-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. WIN NATIONAL ROBOTICS FINALS"
                  maxLength={70}
                />
              </div>

              <div>
                <label htmlFor="hv-vb-category" className="hv-field-label">
                  Category Chip
                </label>
                <input
                  id="hv-vb-category"
                  type="text"
                  className="hv-input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. GOLDEN CRAFT"
                  maxLength={32}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="hv-vb-quote" className="hv-field-label">
                  2027 Power Quote
                </label>
                <input
                  id="hv-vb-quote"
                  type="text"
                  className="hv-input"
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="e.g. Make that change and own the 2027 stage!"
                  maxLength={140}
                />
              </div>

              <div>
                <label htmlFor="hv-vb-date" className="hv-field-label">
                  Target Date
                </label>
                <input
                  id="hv-vb-date"
                  type="text"
                  className="hv-input"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  placeholder="e.g. 2027 or Summer 2027"
                  maxLength={24}
                />
              </div>

              <div>
                <span className="hv-field-label">Manga SFX Stamp</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {SFX_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSfx(preset)}
                      style={{
                        padding: '6px 10px',
                        background: sfx === preset ? '#FFD600' : '#0B0714',
                        color: sfx === preset ? '#0B0714' : '#E2D9F3',
                        border: '2px solid #000',
                        boxShadow: '2px 2px 0 #000',
                        fontFamily: "'Noto Sans TC', sans-serif",
                        fontWeight: 900,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                      }}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="hv-field-label">Stand Accent Color</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {ACCENT_PRESETS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={`Select accent color ${color}`}
                      onClick={() => setAccentColor(color)}
                      style={{
                        width: '30px',
                        height: '30px',
                        background: color,
                        border:
                          accentColor === color
                            ? '3px solid #FFFFFF'
                            : '2.5px solid #000',
                        boxShadow: '2px 2px 0 #000',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className="hv-field-label">Artwork or Custom Upload</span>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <select
                    aria-label="Choose preset poster"
                    className="hv-input"
                    style={{ flex: '1 1 160px' }}
                    value={
                      ART_PRESETS.some((p) => p.path === imageUrl)
                        ? imageUrl
                        : 'custom'
                    }
                    onChange={(e) => {
                      if (e.target.value !== 'custom') {
                        setImageUrl(e.target.value);
                        setUploadName(null);
                      }
                    }}
                  >
                    {ART_PRESETS.map((preset) => (
                      <option key={preset.path} value={preset.path}>
                        {preset.label}
                      </option>
                    ))}
                    {!ART_PRESETS.some((p) => p.path === imageUrl) && (
                      <option value="custom">
                        Uploaded: {uploadName || 'Custom Image'}
                      </option>
                    )}
                  </select>

                  <label
                    htmlFor="hv-new-card-upload"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '10px 12px',
                      background: '#2A0845',
                      color: '#FFD600',
                      border: '2.5px solid #000',
                      boxShadow: '3px 3px 0 #000',
                      fontFamily: "'Syne', sans-serif",
                      fontWeight: 800,
                      fontSize: '0.76rem',
                      cursor: 'pointer',
                    }}
                  >
                    <ImagePlus size={15} />
                    <span>Upload Photo</span>
                    <input
                      id="hv-new-card-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleNewCardFile}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                style={{
                  marginTop: '12px',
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
                marginTop: '16px',
              }}
            >
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                style={{
                  padding: '10px 16px',
                  background: '#120B24',
                  color: '#D8CCF0',
                  border: '2.5px solid #000',
                  boxShadow: '3px 3px 0 #000',
                  fontFamily: "'Syne', sans-serif",
                  fontWeight: 800,
                  fontSize: '0.82rem',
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
                ADD VISION PANEL
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Parallax Manga Collage Grid */}
      {cards.length === 0 ? (
        <div
          style={{
            padding: '36px 20px',
            textAlign: 'center',
            background: '#120B24',
            border: '3px solid #000',
            boxShadow: '6px 6px 0 #000',
            color: '#D8CCF0',
          }}
        >
          <p
            style={{
              margin: '0 0 12px',
              fontFamily: "'Bangers', sans-serif",
              fontSize: '1.6rem',
              color: '#FFD600',
            }}
          >
            YOUR 2027 COLLAGE IS EMPTY!
          </p>
          <button
            type="button"
            className="hv-btn-add"
            onClick={() => setShowAddForm(true)}
          >
            <Plus size={16} />
            <span>+ Add 2027 Vision Card</span>
          </button>
        </div>
      ) : (
        <div className="hv-vision-grid">
          <AnimatePresence>
            {cards.map((card, index) => (
              <ParallaxVisionCard
                key={card.id}
                card={card}
                index={index}
                imageFailed={Boolean(failedImages[card.id])}
                onImageError={(id) =>
                  setFailedImages((prev) => ({ ...prev, [id]: true }))
                }
                onUploadFile={handleCardImageUpload}
                onDelete={onDeleteCard}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}

export default VisionBoard;
