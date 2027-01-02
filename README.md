# Local AI Video & YouTube Pipeline (Apple Silicon)

100% local, code-driven YouTube video & channel growth pipeline built for Mac Apple Silicon — supports both **vertical Shorts (`1080×1920`)** and **full widescreen explainer videos (`1920×1080`, 30fps)**, plus **automated `1280×720` thumbnails, `.srt` captions, search-demand/RPM scoring, monetization CTA footers, and pre-publish QA validation**.

> **No paid GPU servers required.** Research, demand scoring, script planning, voice synthesis, word-level captioning, ambient music synthesis, thumbnail design, H.264 rendering, and audio/stream QA all run locally. YouTube uploads default to **`private`** so you always review before publishing.

---

## Architecture (End-to-End Pipeline)

| Stage | Script / Command | Engine | Output |
| --- | --- | --- | --- |
| **0 · Demand, Outliers & Research** | [`pipeline/0_research.mjs`](pipeline/0_research.mjs) · `npm run niche` · `npm run outliers` · `npm run study` | Live **YouTube Outliers (`views ÷ subs`)** + **`yt-dlp` hook/transcript study** + **Autocomplete/RPM scoring** + Gemini Search → Serper → GitHub/HN/Wikipedia | Verified facts + proven viral angles & hook pacing |
| **1 · Plan JSON** | [`pipeline/1_plan.mjs`](pipeline/1_plan.mjs) · `npm run plan` | LM Studio (Gemma 4 / Ollama) or Gemini + `channel.config.json` voice style guide & CTA links | `data/<slug>.json` (script, scenes, description, tags, pinned comment) |
| **2 · Voiceover** | [`pipeline/2_voice.mjs`](pipeline/2_voice.mjs) · `npm run voice` | **Kokoro-82M** (`kokoro-js`, local CPU, `≤22`-word chunks + `160ms` pauses) · Edge/Gemini TTS for Arabic | `public/<slug>.wav` |
| **3 · Captions + SRT** | [`pipeline/3_captions.mjs`](pipeline/3_captions.mjs) · `npm run captions` | **Whisper.cpp** (`ggml-base.en.bin` / `ggml-small.bin` AR) + BPE merging + SubRip exporter | Exact word JSON + `output/<slug>.srt` |
| **+ Audio Bed** | [`pipeline/make_audio_bed.py`](pipeline/make_audio_bed.py) · `npm run bgm` | Pure Python stdlib synth (ambient pad + soft pulse + chapter chimes/whooshes) | `public/<slug>-bgm.wav` |
| **4 · Render & Master HD** | [`pipeline/4_render.mjs`](pipeline/4_render.mjs) · `npm run master` | **Remotion** (H.264 CRF 18) + **FFmpeg `sidechaincompress` auto-ducking & 2-pass `-14 LUFS` `loudnorm`** (`+faststart`) | `output/<slug>.mp4` |
| **5 · Thumbnail** | [`pipeline/6_thumbnail.mjs`](pipeline/6_thumbnail.mjs) · `npm run thumbnail` | Remotion `<Still id="YouTubeThumbnail" />` (`1280×720` JPEG `< 2 MB`) | `output/<slug>-thumb.jpg` |
| **6 · Pre-Publish QA** | [`pipeline/7_validate.mjs`](pipeline/7_validate.mjs) · `npm run validate` | Checks title/tag limits, format hygiene, links, `.srt`, thumbnail size, `ffprobe` streams, **`ebur128` LUFS, `blackdetect`, `freezedetect`, `--sheet` contact sheet** | Pass/Warn/Fail QA scorecard |
| **7 · Safe Upload** | [`pipeline/5_upload.mjs`](pipeline/5_upload.mjs) · `npm run upload` | **YouTube Data API v3** (`private` default) + auto thumbnail, `.srt` track, playlist assignment & `--update <videoId>` | Private YouTube draft + ready-to-pin comment |

---

## Included Remotion Compositions

Registered in [`src/Root.tsx`](src/Root.tsx):

- **Long-Form Widescreen (`1920×1080`, 30fps):**
  - `AiMoneyPipelineVideo` — 8-chapter explainer with animated aurora grid, chapter progress stepper, compounding curve chart, 6-stage glowing pipeline map, live terminal + JSON editor, Kokoro waveform + Whisper token visualizer, morphing 9:16 → 16:9 Remotion studio, YouTube API v3 safety gate, and creator flywheel ([`src/compositions/AiMoneyPipelineVideo.tsx`](src/compositions/AiMoneyPipelineVideo.tsx)).
- **Thumbnail Studio (`1280×720` Still):**
  - `YouTubeThumbnail` — high-CTR dark-studio thumbnail generator driven from `data/<slug>.json` ([`src/compositions/YouTubeThumbnail.tsx`](src/compositions/YouTubeThumbnail.tsx)).
- **Vertical Shorts (`1080×1920`, 30fps):**
  - `NeoBrutalistShort`, `PromptHackShort`, `ComparisonShort`, `AeroPressRecipeShort`, `ClaudeTipsShort`.

---

## Monetization & Channel Config (`channel.config.json`)

Edit [`channel.config.json`](channel.config.json) once to power every video automatically:
- **Above-the-fold CTA links** (`ctaTopLinks`: GitHub repo, paid templates/prompt packs, newsletter — blank URLs are skipped automatically)
- **Affiliate links, community invite & business email**
- **Named YouTube playlists** (`playlists`) for binge-watching session time
- **Compliance & affiliate disclaimer**
- **Channel voice & retention rules** (`voiceStyleGuide`) injected into Stage 1 planning
- **Auto-generated `pinnedComment`** printed after every upload/update

---

## Quick Start

### 1. Install & setup Whisper.cpp (one-time)
```bash
npm install
npm run setup:whisper
```

### 2. Score a topic's search demand & RPM before scripting
```bash
npm run niche -- "ai youtube automation"
```

### 3. Build, thumbnail, validate & upload a 16:9 Long-Form Video
```bash
# Voiceover + Whisper captions (.srt exported automatically)
npm run voice -- data/ai-money-pipeline-guide.json
npm run captions -- data/ai-money-pipeline-guide.json

# Ambient music bed + chapter transition SFX
npm run bgm -- data/ai-money-pipeline-guide.json

# Render 1920x1080 H.264 MP4 + 1280x720 thumbnail
npm run render:short -- data/ai-money-pipeline-guide.json
npm run thumbnail -- data/ai-money-pipeline-guide.json

# Run full Pre-Publish QA Validator
npm run validate -- data/ai-money-pipeline-guide.json

# Upload safely as a PRIVATE draft (attaches thumbnail, SRT & playlist)
npm run upload -- data/ai-money-pipeline-guide.json
```

### 4. Update an already-uploaded video (title, description, tags, thumbnail, SRT)
```bash
# One-time: grant full YouTube Studio OAuth scopes
npm run upload:reauth

# Push updated metadata + thumbnail + .srt captions to an existing video ID
node pipeline/5_upload.mjs data/ai-money-pipeline-guide.json --update <VIDEO_ID>
```

### 5. Generate a brand-new Short from an idea (LM Studio / Gemma 4 or Gemini)
```bash
npm run short -- "3 Mac terminal shortcuts that save 1 hour every week" --no-upload
```

### 6. Live visual editing in Remotion Studio
```bash
npm run studio
```

---

## Environment Variables

Copy `.env.example` to `.env` (git-ignored):

```bash
cp .env.example .env
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `LLM_PROVIDER` | `lmstudio` | `lmstudio` or `gemini` |
| `LLM_BASE_URL` | `http://127.0.0.1:1235/v1` | OpenAI-compatible local endpoint (LM Studio / Ollama) |
| `LM_STUDIO_MODEL` | auto-detect | Optional model ID override |
| `GEMINI_API_KEY` | *(optional)* | Enables Gemini planning, Google Search grounding & Arabic TTS |
| `SERPER_API_KEY` | *(optional)* | Enables Serper Google Search fallback in Stage 0 |
| `KOKORO_VOICE` | `am_adam` | Local English voice (`af_heart`, `af_bella`, `am_michael`, `bf_emma`, …) |
| `ARABIC_VOICE` | `ar-SA-HamedNeural` | Edge Neural Arabic TTS fallback |
| `BRAND_HANDLE` | `@Aawadallah` | Channel handle badge in rendered videos |
| `BRAND_BADGE` | `A` | Fallback monogram badge |

---

## Project Structure

```text
shorts-pipeline/
├── channel.config.json       # Monetization CTAs, playlists, disclaimers & voice rules
├── data/                     # Storyboard JSONs, scripts & word captions
├── pipeline/
│   ├── lib/
│   │   ├── channel_config.mjs  # Description composer, pinned comments & playlist resolver
│   │   └── niche_research.mjs  # Live YouTube autocomplete & RPM demand scorer
│   ├── 0_research.mjs        # Grounded web search + YouTube search demand
│   ├── 1_plan.mjs            # Storyboard JSON generator (LM Studio / Gemini)
│   ├── 2_voice.mjs           # Kokoro-82M local TTS + Edge/Gemini Arabic
│   ├── 3_captions.mjs        # Whisper.cpp word timestamps + .srt exporter
│   ├── 4_render.mjs          # Remotion 1080p / Shorts renderer
│   ├── 5_upload.mjs          # YouTube Data API v3 upload/update + thumb/SRT/playlist
│   ├── 6_thumbnail.mjs       # 1280x720 Remotion thumbnail generator
│   ├── 7_validate.mjs        # Automated pre-publish QA validator
│   └── make_audio_bed.py     # Pure-Python ambient music + chapter SFX synth
├── public/logo.png           # Channel badge asset (generated *.wav ignored)
└── src/
    ├── Root.tsx              # Composition & Still registry
    ├── components/longform/  # 16:9 studio stage & 8-chapter scenes
    ├── components/neobrutalist/ # Vertical Shorts components
    └── compositions/         # Full-video, Shorts & YouTubeThumbnail compositions
```

---

## License

MIT
