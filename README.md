# Local AI Video & YouTube Pipeline (Apple Silicon)

100% local, code-driven YouTube video generator built for Mac Apple Silicon — supports both **vertical Shorts (`1080×1920`)** and **full widescreen explainer videos (`1920×1080`, 30fps)** using React & Remotion.

> **No paid GPU servers required.** Research, script planning, voice synthesis, word-level captioning, ambient music synthesis, and H.264 video rendering all run on your machine. YouTube uploads default to **`private`** so you can always validate before publishing.

---

## Architecture (6-Stage Pipeline)

| Stage | Script | Engine | Output |
| --- | --- | --- | --- |
| **0 · Research** | [`pipeline/0_research.mjs`](pipeline/0_research.mjs) | Gemini Google Search → Serper API → keyless fallback (GitHub README, Hacker News, Wikipedia) | Verified topic facts |
| **1 · Plan JSON** | [`pipeline/1_plan.mjs`](pipeline/1_plan.mjs) | LM Studio (e.g. Gemma 4 at `127.0.0.1:1235/v1`, Ollama compatible) or Gemini | `data/<slug>.json` |
| **2 · Voiceover** | [`pipeline/2_voice.mjs`](pipeline/2_voice.mjs) | **Kokoro-82M** (`kokoro-js`, local CPU, `≤22`-word chunks + `160ms` pauses) · Edge/Gemini TTS for Arabic | `public/<slug>.wav` |
| **3 · Captions** | [`pipeline/3_captions.mjs`](pipeline/3_captions.mjs) | **Whisper.cpp** (`ggml-base.en.bin` / `ggml-small.bin` AR) with BPE token merging | Exact `[startMs, endMs]` word timestamps |
| **+ Audio Bed** | [`pipeline/make_audio_bed.py`](pipeline/make_audio_bed.py) | Pure Python stdlib synth (ambient pad + subtle pulse + chapter chimes/whooshes) | `public/<slug>-bgm.wav` |
| **4 · Render** | [`pipeline/4_render.mjs`](pipeline/4_render.mjs) | **Remotion** (`React` + `TypeScript` → H.264 / AAC MP4 @ 30fps) | `output/<slug>.mp4` |
| **5 · Upload** | [`pipeline/5_upload.mjs`](pipeline/5_upload.mjs) | **YouTube Data API v3** (OAuth 2.0, auto-refreshed token, **`private` by default**) | Private YouTube draft |

---

## Included Remotion Compositions

Registered in [`src/Root.tsx`](src/Root.tsx):

- **Long-Form Widescreen (`1920×1080`, 30fps):**
  - `AiMoneyPipelineVideo` — 8-chapter explainer with animated aurora grid, chapter progress stepper, compounding curve chart, 6-stage glowing pipeline map, live terminal + JSON editor, Kokoro waveform + Whisper token visualizer, morphing 9:16 → 16:9 Remotion studio, YouTube API v3 safety gate, and creator flywheel ([`src/compositions/AiMoneyPipelineVideo.tsx`](src/compositions/AiMoneyPipelineVideo.tsx)).
- **Vertical Shorts (`1080×1920`, 30fps):**
  - `NeoBrutalistShort` — crisp neo-brutalist card workflow short
  - `PromptHackShort` — dark-mode UI demo short
  - `ComparisonShort` — side-by-side comparison short
  - `AeroPressRecipeShort` — recipe breakdown short
  - `ClaudeTipsShort` — developer tips short with animated keycaps & starburst

---

## Prerequisites

- **macOS (Apple Silicon recommended)** or Linux/Windows with `ffmpeg`
- **Node.js 20+** and `npm`
- **Python 3** (stdlib only — used by `pipeline/make_audio_bed.py`)
- *(Optional)* **LM Studio** or **Ollama** for local storyboard generation
- *(Optional)* **Google Cloud Console OAuth credentials** for automated YouTube uploads

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Download local Whisper.cpp models (one-time, recommended)
```bash
npm run setup:whisper
```

### 3. Preview live in Remotion Studio
```bash
npm run studio
```

---

## Usage

### Build the 16:9 Long-Form Explainer Video (`AiMoneyPipelineVideo`)
```bash
# 1. Generate local voiceover (Kokoro-82M)
node pipeline/2_voice.mjs data/ai-money-pipeline-guide.json

# 2. Generate exact word-level timestamps (Whisper.cpp)
node pipeline/3_captions.mjs data/ai-money-pipeline-guide.json

# 3. Synthesize ambient music bed + chapter transition SFX (Python stdlib)
python3 pipeline/make_audio_bed.py data/ai-money-pipeline-guide.json

# 4. Render 1920x1080 H.264 MP4 (CRF 18)
./node_modules/.bin/remotion render src/index.ts AiMoneyPipelineVideo \
  output/ai-money-pipeline-guide.mp4 \
  --props=data/ai-money-pipeline-guide.json \
  --codec=h264 --crf=18
```

### Build a YouTube Short (Existing Storyboard)
```bash
npm run build:short -- --input data/script1_prompt_hack.json
```
Output: `output/ai-prompt-spreadsheet-hack.mp4`

### Generate a Brand-New Short From an Idea (LM Studio / Gemma 4)
1. Open **LM Studio**, load a model (e.g. **Gemma 4**), go to the **Developer** tab, and start the server (`http://127.0.0.1:1235`).
2. Run:
```bash
npm run short -- "3 Mac terminal shortcuts that save 1 hour every week" --no-upload
```
Flags:
- `--no-upload` — render locally without uploading
- `--unlisted` / `--public` — override the default `private` privacy status
- `--provider gemini --model gemini-2.5-flash` — plan with Gemini instead of LM Studio

### Upload to YouTube (One-Time OAuth Setup)
1. In [Google Cloud Console](https://console.cloud.google.com/), create a project and enable **YouTube Data API v3**.
2. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID** (type: **Desktop app**).
3. Download the JSON file to `credentials/client_secret.json` (git-ignored).
4. Upload as a `private` draft for final review:
```bash
npm run upload -- data/script1_prompt_hack.json
```

> **Note:** When using `style: "neobrutalist"`, `pipeline/5_upload.mjs` looks for `output/<slug>-neo.mp4` first and falls back to `output/<slug>.mp4`.

---

## Environment Variables

Copy `.env.example` to `.env` (git-ignored) and fill in only what you need:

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

## Pre-Publish Validation Checklist

Before flipping any uploaded video from **`private`** to **`public`**:
1. Verify all spoken and on-screen facts/commands match your real code.
2. Check audio peak headroom (no clipping, steady RMS, clear voiceover above music bed).
3. Audit Whisper.cpp word timestamps and technical term casing/spelling.
4. Inspect rendered frames from every chapter (no overlap, clipped text, or blank frames).

---

## Project Structure

```text
shorts-pipeline/
├── data/                     # Storyboard JSONs, scripts & word captions
├── pipeline/                 # 0_research → 5_upload + make_audio_bed.py
├── public/logo.png           # Channel badge asset (generated *.wav ignored)
├── src/
│   ├── Root.tsx              # Remotion composition registry
│   ├── types.ts              # Zod props schema
│   ├── components/
│   │   ├── longform/         # 16:9 studio stage & 8-chapter scenes
│   │   ├── neobrutalist/     # Vertical Shorts UI components
│   │   └── ...               # Captions & shared widgets
│   └── compositions/         # Full-video & Shorts Remotion compositions
├── remotion.config.ts
└── package.json
```

---

## License

MIT — feel free to fork, customize the brand badge/colors, and build your own automated channel.
