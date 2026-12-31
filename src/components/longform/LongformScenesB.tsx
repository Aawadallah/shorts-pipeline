import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ChapterHeader,
  GlassCard,
  LF_MONO,
  PillBadge,
} from './StudioStage';

interface SceneProps {
  durationInFrames: number;
}

/* -------------------------------------------------------------------------- */
/* CHAPTER 4: STAGES 2 & 3 — KOKORO VOICEOVER & WHISPER.CPP CAPTIONS          */
/* -------------------------------------------------------------------------- */
export const AudioScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barCount = 44;
  const waveBars = Array.from({ length: barCount }, (_, i) => {
    const center = 1 - Math.abs(i - barCount / 2) / (barCount / 2);
    const amp =
      0.22 +
      0.78 *
        center *
        (0.45 + 0.55 * Math.abs(Math.sin(frame * 0.22 + i * 0.42) * Math.cos(frame * 0.08 - i * 0.17)));
    return Math.round(amp * 110);
  });

  const tokens = [
    { w: 'Exact', s: 1240, e: 1580 },
    { w: 'word', s: 1580, e: 1860 },
    { w: 'timestamps', s: 1860, e: 2510 },
    { w: 'highlight', s: 2510, e: 2980 },
    { w: 'on', s: 2980, e: 3140 },
    { w: 'beat.', s: 3140, e: 3560 },
  ];
  const activeWordIdx = Math.floor((frame / 18) % tokens.length);

  const cardIn = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 22 }}>
      <ChapterHeader
        index="04"
        eyebrow="Stages 2 & 3 · Voice & Sync"
        title="Local Studio Voice &"
        highlight="Exact Captions"
        accent="#FB7185"
        subtitle="Kokoro-82M chunked synthesis paired with Whisper.cpp BPE word merging."
      />

      {/* Top Console: Kokoro-82M Voiceover */}
      <div style={{ opacity: cardIn, transform: `translateY(${(1 - cardIn) * 26}px)` }}>
        <GlassCard glowColor="#FB7185" padding={30}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <PillBadge label="2_voice.mjs" color="#FB7185" icon="🎙️" mono />
              <span style={{ fontSize: 26, fontWeight: 900, color: '#F8FAFC' }}>
                Kokoro-82M · Local ONNX CPU
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {['am_adam (EN)', 'af_heart (EN)', 'ar-SA-HamedNeural (AR)', 'Charon (Gemini AR)'].map((v, i) => (
                <span
                  key={v}
                  style={{
                    fontFamily: LF_MONO,
                    fontSize: 13,
                    fontWeight: 700,
                    padding: '6px 12px',
                    borderRadius: 10,
                    backgroundColor: i === 0 ? 'rgba(251,113,133,0.2)' : 'rgba(148,163,184,0.1)',
                    border: i === 0 ? '1px solid #FB7185' : '1px solid rgba(148,163,184,0.2)',
                    color: i === 0 ? '#FDA4AF' : '#CBD5E1',
                  }}
                >
                  {v}
                </span>
              ))}
            </div>
          </div>

          {/* Animated Waveform Visualizer */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              height: 122,
              padding: '0 18px',
              borderRadius: 18,
              backgroundColor: 'rgba(7,11,18,0.68)',
              border: '1px solid rgba(251,113,133,0.24)',
            }}
          >
            {waveBars.map((h, i) => (
              <div
                key={i}
                style={{
                  width: 14,
                  height: h,
                  borderRadius: 999,
                  background: 'linear-gradient(180deg, #FBBF24 0%, #FB7185 100%)',
                  opacity: 0.92,
                }}
              />
            ))}
          </div>

          {/* Chunk Splitter Diagram */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginTop: 20 }}>
            {[
              { label: 'Chunk Size', value: '≤ 22 words', sub: 'Prevents token truncation', col: '#FB7185' },
              { label: 'Sentence Pause', value: '160 ms', sub: 'Natural breathing cadence', col: '#FBBF24' },
              { label: 'Sample Rate', value: '24 kHz PCM', sub: '16-bit mono WAV output', col: '#38BDF8' },
              { label: 'Speed', value: '1.06×', sub: 'Crisp YouTube pacing', col: '#34D399' },
            ].map((m) => (
              <div
                key={m.label}
                style={{
                  padding: '14px 18px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(148,163,184,0.16)',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{m.label}</div>
                <div style={{ fontFamily: LF_MONO, fontSize: 24, fontWeight: 900, color: m.col, marginTop: 4 }}>{m.value}</div>
                <div style={{ fontSize: 13, color: '#CBD5E1', marginTop: 2 }}>{m.sub}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Bottom Console: Whisper.cpp Word Alignment */}
      <div style={{ opacity: cardIn, transform: `translateY(${(1 - cardIn) * 32}px)` }}>
        <GlassCard glowColor="#FBBF24" padding={28}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <PillBadge label="3_captions.mjs" color="#FBBF24" icon="⏱️" mono />
              <span style={{ fontSize: 24, fontWeight: 900, color: '#F8FAFC' }}>
                Whisper.cpp Token Merging → Word Timestamps
              </span>
            </div>
            <span style={{ fontFamily: LF_MONO, fontSize: 14, fontWeight: 700, color: '#FDE68A' }}>
              ggml-base.en.bin · ggml-small.bin
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14 }}>
            {tokens.map((t, idx) => {
              const isAct = idx === activeWordIdx;
              return (
                <div
                  key={t.w}
                  style={{
                    padding: '16px 14px',
                    borderRadius: 16,
                    backgroundColor: isAct ? '#FACC15' : 'rgba(15, 23, 42, 0.85)',
                    border: isAct ? '2px solid #FEF08A' : '1.5px solid rgba(148,163,184,0.22)',
                    textAlign: 'center',
                    transform: isAct ? 'scale(1.06)' : 'scale(1)',
                    boxShadow: isAct ? '0 0 28px rgba(250,204,21,0.45)' : 'none',
                  }}
                >
                  <div style={{ fontSize: 28, fontWeight: 900, color: isAct ? '#070B12' : '#F8FAFC' }}>
                    {t.w}
                  </div>
                  <div style={{ fontFamily: LF_MONO, fontSize: 13, fontWeight: 700, color: isAct ? '#1E293B' : '#94A3B8', marginTop: 6 }}>
                    {t.s}ms → {t.e}ms
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: 12, color: '#64748B', textAlign: 'right', marginTop: 10 }}>
            Illustrative word-alignment window (real Whisper.cpp runs on audio track)
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* CHAPTER 5: STAGE 4 — REMOTION CODE-TO-VIDEO STUDIO                         */
/* -------------------------------------------------------------------------- */
export const RenderScene: React.FC<SceneProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Morph smoothly between 9:16 Short and 16:9 Widescreen right inside the preview!
  const morph = interpolate(
    frame,
    [durationInFrames * 0.32, durationInFrames * 0.56],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const eased = 0.5 - 0.5 * Math.cos(morph * Math.PI);
  const previewW = interpolate(eased, [0, 1], [230, 620]);
  const previewH = interpolate(eased, [0, 1], [408, 349]);
  const renderPct = Math.round(interpolate(frame, [10, durationInFrames - 20], [12, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));

  const codeIn = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });

  const codeLines = [
    ['import ', '{ Composition, spring, Sequence }', " from 'remotion';"],
    ['', '', ''],
    ['<Composition', '', ''],
    ['  id=', '"AiMoneyPipelineVideo"', ''],
    ['  width={', eased > 0.5 ? '1920' : '1080', '}'],
    ['  height={', eased > 0.5 ? '1080' : '1920', '}'],
    ['  fps={', '30', '}'],
    ['  component={', 'AiMoneyPipelineVideo', '}'],
    ['/>', '', ''],
    ['', '', ''],
    ['// Every frame is deterministic React', '', ''],
    ['const scale = ', 'spring({ frame, fps })', ';'],
    ['const opacity = ', 'interpolate(frame, [0, 18], [0, 1])', ';'],
  ];

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <ChapterHeader
        index="05"
        eyebrow="Stage 4 · Code-Driven Video"
        title="Render Motion Graphics"
        highlight="With React"
        accent="#60A5FA"
        subtitle="Remotion compiles TypeScript + spring physics straight to H.264 MP4."
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.1fr', gap: 30, alignItems: 'stretch' }}>
        {/* Left: Code Editor */}
        <div style={{ opacity: codeIn, transform: `translateY(${(1 - codeIn) * 26}px)` }}>
          <GlassCard glowColor="#60A5FA" padding={0} style={{ overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 22px', backgroundColor: 'rgba(96,165,250,0.09)', borderBottom: '1px solid rgba(96,165,250,0.22)' }}>
              <span style={{ fontFamily: LF_MONO, fontSize: 15, fontWeight: 800, color: '#BFDBFE' }}>
                src/Root.tsx
              </span>
              <span style={{ fontFamily: LF_MONO, fontSize: 13, color: '#34D399', fontWeight: 700 }}>
                TSX · 30 FPS
              </span>
            </div>
            <div style={{ padding: '26px 28px', fontFamily: LF_MONO, fontSize: 19, lineHeight: 1.72, flex: 1 }}>
              {codeLines.map(([a, b, c], i) => (
                <div key={i} style={{ display: 'flex', gap: 16 }}>
                  <span style={{ color: '#475569', width: 24, textAlign: 'right' }}>{i + 1}</span>
                  <span>
                    <span style={{ color: a.startsWith('//') ? '#64748B' : '#93C5FD' }}>{a}</span>
                    <span style={{ color: i === 4 || i === 5 || i === 6 ? '#FACC15' : '#6EE7B7', fontWeight: 700 }}>{b}</span>
                    <span style={{ color: '#CBD5E1' }}>{c}</span>
                  </span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, padding: '18px 24px', borderTop: '1px solid rgba(148,163,184,0.14)', flexWrap: 'wrap' }}>
              {['Reusable Components', 'Locked Branding', 'Batch Render', 'Git Versioned'].map((tag) => (
                <span key={tag} style={{ fontSize: 13, fontWeight: 800, color: '#60A5FA', backgroundColor: 'rgba(96,165,250,0.14)', padding: '6px 12px', borderRadius: 999 }}>
                  ✓ {tag}
                </span>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Right: Morphing Viewport Preview (9:16 -> 16:9) */}
        <GlassCard glowColor="#34D399" padding={30} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <PillBadge
              label={eased > 0.5 ? '16:9 Widescreen · 1920×1080' : '9:16 Short · 1080×1920'}
              color={eased > 0.5 ? '#34D399' : '#FACC15'}
              icon="📐"
            />
            <span style={{ fontFamily: LF_MONO, fontSize: 15, fontWeight: 800, color: '#CBD5E1' }}>
              H.264 · AAC
            </span>
          </div>

          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 420 }}>
            <div
              style={{
                width: previewW,
                height: previewH,
                borderRadius: 24,
                border: `3px solid ${eased > 0.5 ? '#34D399' : '#FACC15'}`,
                background: 'linear-gradient(145deg, #0F172A 0%, #1E293B 100%)',
                boxShadow: `0 24px 60px rgba(0,0,0,0.65), 0 0 40px ${eased > 0.5 ? '#34D39933' : '#FACC1533'}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 24,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div style={{ position: 'absolute', top: 14, left: 16, fontFamily: LF_MONO, fontSize: 13, color: '#94A3B8', fontWeight: 700 }}>
                {Math.round(interpolate(eased, [0, 1], [1080, 1920]))} × {Math.round(interpolate(eased, [0, 1], [1920, 1080]))}
              </div>
              <div style={{ fontSize: eased > 0.5 ? 42 : 24, fontWeight: 900, color: '#F8FAFC', textAlign: 'center', lineHeight: 1.1 }}>
                {eased > 0.5 ? 'Full YouTube Video' : 'YouTube Short'}
              </div>
              <div style={{ fontSize: eased > 0.5 ? 20 : 14, color: eased > 0.5 ? '#34D399' : '#FACC15', fontWeight: 800, marginTop: 10 }}>
                {eased > 0.5 ? 'Same Repo · Same Engine' : 'Vertical Template'}
              </div>
              <div
                style={{
                  marginTop: 22,
                  width: '72%',
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: 'rgba(148,163,184,0.2)',
                  overflow: 'hidden',
                }}
              >
                <div style={{ width: `${renderPct}%`, height: '100%', backgroundColor: eased > 0.5 ? '#34D399' : '#FACC15' }} />
              </div>
            </div>
          </div>

          <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: LF_MONO, fontSize: 14, fontWeight: 700, marginBottom: 8 }}>
              <span style={{ color: '#94A3B8' }}>remotion render src/index.ts</span>
              <span style={{ color: '#34D399' }}>{renderPct}% · 30fps</span>
            </div>
            <div style={{ width: '100%', height: 10, borderRadius: 999, backgroundColor: 'rgba(148,163,184,0.18)', overflow: 'hidden' }}>
              <div style={{ width: `${renderPct}%`, height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #60A5FA, #34D399)' }} />
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* CHAPTER 6: STAGE 5 — YOUTUBE DATA API v3 & SAFETY GATE                     */
/* -------------------------------------------------------------------------- */
export const UploadScene: React.FC<SceneProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const checks = [
    { label: 'Facts & Technical Accuracy Verified', sub: 'Grounded against actual repo code', at: Math.round(durationInFrames * 0.62) },
    { label: 'Audio Levels & Peak Check Clean', sub: 'Zero clipping · balanced music bed', at: Math.round(durationInFrames * 0.69) },
    { label: 'Whisper Caption Sync Audited', sub: 'Exact millisecond word alignment', at: Math.round(durationInFrames * 0.76) },
    { label: 'Every Chapter Frame Visually Inspected', sub: 'No overlap, clipping, or blank frames', at: Math.round(durationInFrames * 0.83) },
  ];
  const cardIn = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <ChapterHeader
        index="06"
        eyebrow="Stage 5 · Safe Publishing"
        title="YouTube API v3 &"
        highlight="Human Review Gate"
        accent="#FBBF24"
        subtitle="Never auto-publish blindly — every upload defaults to PRIVATE first."
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.05fr', gap: 30, opacity: cardIn, transform: `translateY(${(1 - cardIn) * 24}px)` }}>
        {/* Left: OAuth & Metadata Payload */}
        <GlassCard glowColor="#60A5FA" padding={32} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <PillBadge label="5_upload.mjs" color="#60A5FA" icon="🔐" mono />
              <span style={{ fontFamily: LF_MONO, fontSize: 13, color: '#34D399', fontWeight: 800 }}>
                OAUTH 2.0
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
              <div style={{ flex: 1, padding: '14px 16px', borderRadius: 14, backgroundColor: 'rgba(15,23,42,0.85)', border: '1px solid rgba(96,165,250,0.35)', fontFamily: LF_MONO, fontSize: 14, color: '#BFDBFE' }}>
                client_secret.json
              </div>
              <span style={{ color: '#60A5FA', fontSize: 22, fontWeight: 900 }}>→</span>
              <div style={{ flex: 1, padding: '14px 16px', borderRadius: 14, backgroundColor: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.4)', fontFamily: LF_MONO, fontSize: 14, color: '#6EE7B7' }}>
                token.json (auto-refresh)
              </div>
            </div>

            <div style={{ padding: '20px 22px', borderRadius: 16, backgroundColor: 'rgba(7,11,18,0.75)', border: '1px solid rgba(148,163,184,0.18)', fontFamily: LF_MONO, fontSize: 16, lineHeight: 1.7 }}>
              <div style={{ color: '#94A3B8' }}>{'// youtube.videos.insert payload'}</div>
              <div><span style={{ color: '#7DD3FC' }}>title:</span> <span style={{ color: '#FDE68A' }}>"How to Earn Money With AI..."</span></div>
              <div><span style={{ color: '#7DD3FC' }}>categoryId:</span> <span style={{ color: '#34D399' }}>"28"</span> <span style={{ color: '#64748B' }}>// Science & Tech</span></div>
              <div><span style={{ color: '#7DD3FC' }}>tags:</span> <span style={{ color: '#CBD5E1' }}>["ai", "remotion", "local ai"]</span></div>
              <div><span style={{ color: '#7DD3FC' }}>privacyStatus:</span> <span style={{ color: '#FBBF24', fontWeight: 900 }}>"private"</span></div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 22px', borderRadius: 16, backgroundColor: 'rgba(251,191,36,0.1)', border: '1.5px solid rgba(251,191,36,0.45)' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#FBBF24', letterSpacing: '0.08em' }}>DEFAULT UPLOAD STATUS</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#F8FAFC', marginTop: 2 }}>🔒 PRIVATE DRAFT</div>
            </div>
            <div style={{ padding: '8px 18px', borderRadius: 999, backgroundColor: '#FBBF24', color: '#070B12', fontSize: 15, fontWeight: 900 }}>
              SAFE BY DEFAULT
            </div>
          </div>
        </GlassCard>

        {/* Right: Pre-Publish Validation Gate Checklist */}
        <GlassCard glowColor="#34D399" padding={32} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <PillBadge label="Pre-Publish Validation" color="#34D399" icon="🛡️" />
            <span style={{ fontFamily: LF_MONO, fontSize: 14, fontWeight: 800, color: '#94A3B8' }}>
              {checks.filter((c) => frame >= c.at).length} / 4 PASSED
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 4 }}>
            {checks.map((c) => {
              const done = frame >= c.at;
              return (
                <div
                  key={c.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    padding: '18px 20px',
                    borderRadius: 18,
                    backgroundColor: done ? 'rgba(52,211,153,0.10)' : 'rgba(15,23,42,0.72)',
                    border: done ? '1.5px solid rgba(52,211,153,0.5)' : '1.5px solid rgba(148,163,184,0.18)',
                  }}
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      backgroundColor: done ? '#34D399' : 'rgba(148,163,184,0.16)',
                      color: done ? '#070B12' : '#64748B',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 22,
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    {done ? '✓' : '·'}
                  </div>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: done ? '#F8FAFC' : '#94A3B8' }}>
                      {c.label}
                    </div>
                    <div style={{ fontSize: 15, color: done ? '#6EE7B7' : '#64748B', marginTop: 2 }}>
                      {c.sub}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ fontSize: 13, color: '#64748B', textAlign: 'right', marginTop: 'auto' }}>
            Only flip PRIVATE → PUBLIC after full human review
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* CHAPTER 7: ACTION PLAN & FLYWHEEL OUTRO                                    */
/* -------------------------------------------------------------------------- */
export const OutroScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const spin = frame * 0.45;
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });

  const steps = [
    { n: '01', title: 'Pick One Focused Niche', desc: 'Solve real problems you already understand deeply.', col: '#38BDF8' },
    { n: '02', title: 'Automate 80% · Craft 20%', desc: 'Let AI handle plumbing; keep hooks, taste & QA human.', col: '#34D399' },
    { n: '03', title: 'Stack Income Streams', desc: 'Combine YouTube + client automation + digital templates.', col: '#FACC15' },
  ];

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        gridTemplateColumns: '1.15fr 0.95fr',
        gap: 44,
        alignItems: 'center',
        opacity: enter,
        transform: `translateY(${(1 - enter) * 28}px)`,
      }}
    >
      {/* Left: 3-Step Roadmap + Subscribe */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <PillBadge label="Your Playbook · Start This Week" color="#34D399" icon="🚀" />
        <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.04, letterSpacing: '-0.035em', color: '#F8FAFC' }}>
          Automate the <span style={{ color: '#38BDF8' }}>80%</span>.
          <br />
          Craft the <span style={{ color: '#FACC15' }}>20%</span>.
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 6 }}>
          {steps.map((s) => (
            <GlassCard key={s.n} padding="18px 24px" style={{ display: 'flex', alignItems: 'center', gap: 18, borderColor: `${s.col}55` }}>
              <span style={{ fontFamily: LF_MONO, fontSize: 20, fontWeight: 900, color: '#070B12', backgroundColor: s.col, padding: '8px 13px', borderRadius: 12 }}>
                {s.n}
              </span>
              <div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#F8FAFC' }}>{s.title}</div>
                <div style={{ fontSize: 17, color: '#94A3B8', marginTop: 2 }}>{s.desc}</div>
              </div>
            </GlassCard>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 10 }}>
          <div
            style={{
              padding: '16px 36px',
              borderRadius: 999,
              background: 'linear-gradient(90deg, #EF4444 0%, #F97316 100%)',
              color: '#FFFFFF',
              fontSize: 24,
              fontWeight: 900,
              boxShadow: '0 14px 36px rgba(239,68,68,0.42)',
            }}
          >
            ▶ Subscribe to @Aawadallah
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#CBD5E1' }}>
            More AI pipelines & dev builds
          </span>
        </div>
      </div>

      {/* Right: Rotating Creator Flywheel */}
      <GlassCard glowColor="#34D399" padding={34} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <div style={{ fontSize: 15, fontWeight: 800, color: '#34D399', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          The Compounding Flywheel
        </div>
        <div style={{ position: 'relative', width: 420, height: 420, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="420" height="420" viewBox="0 0 420 420" style={{ transform: `rotate(${spin}deg)` }}>
            <circle cx="210" cy="210" r="158" fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth="4" strokeDasharray="10 10" />
            <circle cx="210" cy="210" r="158" fill="none" stroke="#34D399" strokeWidth="6" strokeDasharray="190 800" strokeLinecap="round" />
            <circle cx="210" cy="210" r="158" fill="none" stroke="#38BDF8" strokeWidth="6" strokeDasharray="190 800" strokeDashoffset="-250" strokeLinecap="round" />
            <circle cx="210" cy="210" r="158" fill="none" stroke="#A78BFA" strokeWidth="6" strokeDasharray="190 800" strokeDashoffset="-500" strokeLinecap="round" />
            <circle cx="210" cy="210" r="158" fill="none" stroke="#FACC15" strokeWidth="6" strokeDasharray="190 800" strokeDashoffset="-750" strokeLinecap="round" />
          </svg>

          {[
            { label: 'CONTENT', col: '#34D399', x: 0, y: -158 },
            { label: 'AUDIENCE', col: '#38BDF8', x: 158, y: 0 },
            { label: 'TRUST', col: '#A78BFA', x: 0, y: 158 },
            { label: 'REVENUE', col: '#FACC15', x: -158, y: 0 },
          ].map((node) => (
            <div
              key={node.label}
              style={{
                position: 'absolute',
                transform: `translate(${node.x}px, ${node.y}px)`,
                padding: '12px 20px',
                borderRadius: 14,
                backgroundColor: '#0A101D',
                border: `2px solid ${node.col}`,
                color: node.col,
                fontFamily: LF_MONO,
                fontSize: 16,
                fontWeight: 900,
                boxShadow: `0 0 24px ${node.col}44`,
              }}
            >
              {node.label}
            </div>
          ))}

          <div style={{ position: 'absolute', textAlign: 'center' }}>
            <div style={{ fontSize: 30, fontWeight: 900, color: '#F8FAFC' }}>AI + YOU</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#94A3B8', marginTop: 4 }}>@Aawadallah</div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
