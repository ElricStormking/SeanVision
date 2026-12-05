# CRUSH 2027 — SeanVision (`JOJO 冒險野郎 × King of Pop`)

An interactive **CRUSH 2027** webpage encouraging teenagers to complete **5 daily habits** with **JoJo's Bizarre Adventure (JOJO 冒險野郎)** manga aesthetics, **Michael Jackson** music video clips, an animated **2027 Vision Board**, and a full-screen **Cinema Mode**.

- **Live GitHub Pages URL**: https://elricstormking.github.io/SeanVision/

## Features
- **Hero Stage & MJ Clip Deck**: Live countdown to Jan 1, 2027 (switching to `DAY X / 365` in 2027), 5 curated official Michael Jackson YouTube clips (*Beat It*, *Smooth Criminal*, *Man in the Mirror*, *Don't Stop 'Til You Get Enough*, *Billie Jean*), 80s Funk Groove Web Audio synth toggle, anime SFX toggle, and local `.mp4`/`.mp3` file upload.
- **5 Daily Habits & Stand Radar**: Customizable daily pillars (**School Homework**, **Exercise & Training**, **Learn a New Skill**, **Read Books**, **Mind & Deep Sleep**) with streak tracking, 7-day logs, an animated SVG Stand-Stat pentagon radar (`E` → `S`), and a 5/5 `"STAND AWAKENED!"` celebration overlay.
- **Animated 2027 Vision Board & Cinema Mode**: Parallax comic-panel collage with 5 custom JoJo-inspired posters, per-card photo upload, custom goal card creation, and full-screen synchronized Cinema Mode.

## Local Development
```bash
npm install
npm run dev
```

## Build & Deployment
```bash
npm run build
```
Pushes to `main` automatically build and deploy to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
