let audioCtx: AudioContext | null = null;
let grooveTimer: number | null = null;
let grooveStep = 0;
let noiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => undefined);
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  try {
    if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
      return noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  } catch {
    return null;
  }
}

export function playOraHit(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    // Punchy anime bass slam
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.14);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);

    // Bright Stand-sparkle chord ping
    const ping = ctx.createOscillator();
    const pingGain = ctx.createGain();
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(660, now + 0.02);
    ping.frequency.exponentialRampToValueAtTime(1320, now + 0.12);
    pingGain.gain.setValueAtTime(0.14, now + 0.02);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    ping.connect(pingGain);
    pingGain.connect(ctx.destination);
    ping.start(now + 0.02);
    ping.stop(now + 0.19);
  } catch {
    // Ignore audio synthesis errors
  }
}

export function playAwakenFanfare(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    // Dramatic ascending brass-synth arpeggio (F#m / A / B / C# / E / F#)
    const notes = [369.99, 440.0, 493.88, 554.37, 659.25, 739.99];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.075;
      const duration = idx === notes.length - 1 ? 0.55 : 0.22;

      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, start);
      filter.frequency.exponentialRampToValueAtTime(900, start + duration);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.15, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    });
  } catch {
    // Ignore audio synthesis errors
  }
}

function triggerKick(ctx: AudioContext, time: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(135, time);
  osc.frequency.exponentialRampToValueAtTime(42, time + 0.12);
  gain.gain.setValueAtTime(0.32, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(time);
  osc.stop(time + 0.15);
}

function triggerSnare(ctx: AudioContext, time: number): void {
  const buf = getNoiseBuffer(ctx);
  if (buf) {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1100, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(time);
    src.stop(time + 0.15);
  }

  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(185, time);
  body.frequency.exponentialRampToValueAtTime(110, time + 0.08);
  bodyGain.gain.setValueAtTime(0.14, time);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
  body.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  body.start(time);
  body.stop(time + 0.1);
}

function triggerHiHat(ctx: AudioContext, time: number, accent = false): void {
  const buf = getNoiseBuffer(ctx);
  if (!buf) return;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(6500, time);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(accent ? 0.07 : 0.04, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(time);
  src.stop(time + 0.05);
}

function triggerSynthBass(ctx: AudioContext, time: number, freq: number, dur = 0.11): void {
  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq, time);
  sub.type = 'square';
  sub.frequency.setValueAtTime(freq * 0.5, time);

  filter.type = 'lowpass';
  filter.Q.setValueAtTime(5, time);
  filter.frequency.setValueAtTime(1600, time);
  filter.frequency.exponentialRampToValueAtTime(320, time + dur);

  gain.gain.setValueAtTime(0.14, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

  osc.connect(filter);
  sub.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(time);
  sub.start(time);
  osc.stop(time + dur + 0.01);
  sub.stop(time + dur + 0.01);
}

// 16-step funky 80s pop synth bassline in F# minor (Billie Jean / Thriller inspired)
const BASS_PATTERN: Array<number | null> = [
  92.5,  null, 110.0, null,
  123.47, null, 110.0, 92.5,
  92.5,  null, 110.0, null,
  138.59, null, 123.47, 110.0,
];

export function startGroove(): void {
  if (grooveTimer !== null) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  grooveStep = 0;
  // 118 BPM -> 16th note = 60 / 118 / 4 = ~127.12 ms
  const stepMs = (60 / 118 / 4) * 1000;

  const tick = () => {
    const activeCtx = getAudioContext();
    if (!activeCtx) return;
    try {
      const now = activeCtx.currentTime;
      const step = grooveStep % 16;

      // Kick on 0, 4, 8, 12 (four-on-the-floor 80s dance) + syncopated 10
      if (step === 0 || step === 4 || step === 8 || step === 10 || step === 12) {
        triggerKick(activeCtx, now);
      }

      // Snare on 4 and 12 (backbeat 2 and 4)
      if (step === 4 || step === 12) {
        triggerSnare(activeCtx, now);
      }

      // Crisp 8th-note hi-hats
      if (step % 2 === 0) {
        triggerHiHat(activeCtx, now, step % 4 === 2);
      }

      // Funky 80s synth bass
      const note = BASS_PATTERN[step];
      if (note !== null) {
        triggerSynthBass(activeCtx, now, note);
      }

      grooveStep = (grooveStep + 1) % 16;
    } catch {
      // Ignore step errors
    }
  };

  tick();
  grooveTimer = window.setInterval(tick, stepMs);
}

export function stopGroove(): void {
  if (grooveTimer !== null) {
    window.clearInterval(grooveTimer);
    grooveTimer = null;
  }
}
