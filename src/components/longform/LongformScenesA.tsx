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
/* CHAPTER 0: HOOK — "How to Earn Money With AI"                              */
/* -------------------------------------------------------------------------- */
export const HookScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleIn = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const chartIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 15, stiffness: 110 } });
  const drawProg = interpolate(frame, [24, 150], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const badges = [
    { label: '100% Local Apple Silicon', color: '#38BDF8', icon: '⚡' },
    { label: '$0 Monthly GPU Fees', color: '#34D399', icon: '💸' },
    { label: 'Code-Driven Remotion HD', color: '#A78BFA', icon: '🎬' },
    { label: 'Human Review Gate', color: '#FACC15', icon: '🛡️' },
  ];

  // Compounding curve vs flat spam curve
  const sysPath = 'M 50 285 C 150 278, 250 250, 350 205 C 450 155, 535 90, 620 42';
  const spamPath = 'M 50 265 C 160 210, 260 225, 360 248 C 460 266, 540 274, 620 278';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        gridTemplateColumns: '1.12fr 1fr',
        gap: 44,
        alignItems: 'center',
      }}
    >
      {/* Left Hero Headline */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          transform: `translateY(${(1 - titleIn) * 32}px)`,
          opacity: titleIn,
        }}
      >
        <PillBadge label="Full Blueprint · Not a Short" color="#FACC15" icon="▶" />

        <div
          style={{
            fontSize: 78,
            fontWeight: 900,
            lineHeight: 1.02,
            letterSpacing: '-0.04em',
            color: '#F8FAFC',
          }}
        >
          How to Earn Money
          <br />
          With{' '}
          <span
            style={{
              background: 'linear-gradient(90deg, #38BDF8 0%, #34D399 55%, #FACC15 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            AI Systems
          </span>
        </div>

        <div
          style={{
            fontSize: 27,
            color: '#CBD5E1',
            lineHeight: 1.4,
            fontWeight: 500,
            maxWidth: 780,
          }}
        >
          Stop spamming low-effort clips. Own a{' '}
          <strong style={{ color: '#FFFFFF' }}>repeatable automated pipeline</strong> — from
          live research and voiceover to motion graphics and YouTube API uploads.
        </div>

        {/* Staggered Capability Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 8 }}>
          {badges.map((b, i) => {
            const p = spring({
              frame: Math.max(0, frame - 20 - i * 8),
              fps,
              config: { damping: 12, stiffness: 160 },
            });
            return (
              <div
                key={b.label}
                style={{
                  transform: `scale(${0.86 + p * 0.14})`,
                  opacity: p,
                }}
              >
                <PillBadge label={b.label} color={b.color} icon={b.icon} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Animated Comparison Chart */}
      <div
        style={{
          transform: `translateY(${(1 - chartIn) * 38}px) scale(${0.95 + chartIn * 0.05})`,
          opacity: chartIn,
        }}
      >
        <GlassCard glowColor="#38BDF8" padding={34}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Why Systems Win
              </div>
              <div style={{ fontSize: 28, fontWeight: 900, color: '#F8FAFC', marginTop: 4 }}>
                Value & Revenue Over Time
              </div>
            </div>
            <div
              style={{
                fontFamily: LF_MONO,
                fontSize: 14,
                fontWeight: 700,
                color: '#34D399',
                backgroundColor: 'rgba(52,211,153,0.14)',
                border: '1px solid rgba(52,211,153,0.45)',
                borderRadius: 10,
                padding: '6px 12px',
              }}
            >
              COMPOUNDING
            </div>
          </div>

          <svg width="100%" viewBox="0 0 680 330" style={{ overflow: 'visible' }}>
            {/* Grid Lines */}
            {[60, 120, 180, 240, 290].map((y) => (
              <line key={y} x1="45" y1={y} x2="640" y2={y} stroke="rgba(148,163,184,0.14)" strokeWidth="1.5" strokeDasharray="5 6" />
            ))}
            <line x1="45" y1="30" x2="45" y2="295" stroke="rgba(148,163,184,0.35)" strokeWidth="2" />
            <line x1="45" y1="295" x2="645" y2="295" stroke="rgba(148,163,184,0.35)" strokeWidth="2" />

            <defs>
              <linearGradient id="sysGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#34D399" />
              </linearGradient>
              <linearGradient id="sysArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(52,211,153,0.28)" />
                <stop offset="100%" stopColor="rgba(52,211,153,0.0)" />
              </linearGradient>
            </defs>

            {/* Area fill under repeatable system */}
            <path
              d={`${sysPath} L 620 295 L 50 295 Z`}
              fill="url(#sysArea)"
              opacity={drawProg}
            />

            {/* Spam curve (declining) */}
            <path
              d={spamPath}
              fill="none"
              stroke="#FB7185"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray="660"
              strokeDashoffset={660 * (1 - drawProg)}
              opacity={0.85}
            />

            {/* System curve (compounding) */}
            <path
              d={sysPath}
              fill="none"
              stroke="url(#sysGrad)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="720"
              strokeDashoffset={720 * (1 - drawProg)}
            />

            {/* End labels */}
            {drawProg > 0.72 && (
              <>
                <circle cx="620" cy="42" r="9" fill="#34D399" stroke="#070B12" strokeWidth="3" />
                <rect x="405" y="6" width="205" height="36" rx="10" fill="rgba(52,211,153,0.18)" stroke="#34D399" strokeWidth="1.5" />
                <text x="507" y="30" fill="#34D399" fontSize="16" fontWeight="800" textAnchor="middle">
                  Repeatable AI System
                </text>

                <circle cx="620" cy="278" r="7" fill="#FB7185" stroke="#070B12" strokeWidth="3" />
                <text x="520" y="256" fill="#FB7185" fontSize="15" fontWeight="700" textAnchor="middle">
                  Generic AI Spam
                </text>
              </>
            )}

            <text x="50" y="320" fill="#64748B" fontSize="14" fontWeight="700">WEEK 1</text>
            <text x="330" y="320" fill="#64748B" fontSize="14" fontWeight="700" textAnchor="middle">MONTH 3</text>
            <text x="625" y="320" fill="#64748B" fontSize="14" fontWeight="700" textAnchor="end">MONTH 12</text>
          </svg>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 14,
              marginTop: 18,
              paddingTop: 18,
              borderTop: '1px solid rgba(148,163,184,0.16)',
            }}
          >
            {[
              { k: '6 Stages', v: 'Fully Automated' },
              { k: '100% Local', v: 'Kokoro + Whisper' },
              { k: '30 / 60 FPS', v: 'React → H.264' },
            ].map((stat) => (
              <div key={stat.k} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#F8FAFC' }}>{stat.k}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#94A3B8', marginTop: 2 }}>{stat.v}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, color: '#64748B', textAlign: 'right', marginTop: 10 }}>
            Conceptual comparison — not guaranteed earnings
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* CHAPTER 1: 4 REAL WAYS TO EARN MONEY WITH AI                               */
/* -------------------------------------------------------------------------- */
export const MonetizeScene: React.FC<SceneProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Spotlight rotates smoothly across the 4 cards over the chapter
  const prog = frame / Math.max(1, durationInFrames);
  const activeIdx = prog < 0.34 ? 0 : prog < 0.56 ? 1 : prog < 0.78 ? 2 : 3;

  const cards = [
    {
      num: '01',
      title: 'YouTube Content Channels',
      subtitle: 'AdSense + Sponsorships + Search Traffic',
      color: '#34D399',
      tag: 'HIGHEST LEVERAGE',
      body: 'Long-form tech & AI tutorials typically command much higher RPM than Shorts alone.',
      visual: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
          {[
            { label: 'Long-Form Tech', pct: 92, note: 'Higher RPM', col: '#34D399' },
            { label: 'YouTube Shorts', pct: 22, note: 'Volume / Discovery', col: '#38BDF8' },
          ].map((bar) => (
            <div key={bar.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
                <span style={{ color: '#E2E8F0' }}>{bar.label}</span>
                <span style={{ color: bar.col }}>{bar.note}</span>
              </div>
              <div style={{ width: '100%', height: 12, borderRadius: 999, backgroundColor: 'rgba(148,163,184,0.16)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${bar.pct * interpolate(frame, [10, 75], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}%`,
                    height: '100%',
                    borderRadius: 999,
                    background: bar.col,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      num: '02',
      title: 'Client Automation Services',
      subtitle: 'Retainers for Creators & B2B Teams',
      color: '#38BDF8',
      tag: 'FASTEST CASH FLOW',
      body: 'Build weekly video pipelines, product explainers, and automated clip engines for clients.',
      visual: (
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          {['Weekly Videos', 'Onboarding', 'Social Clips'].map((item) => (
            <div
              key={item}
              style={{
                flex: 1,
                textAlign: 'center',
                padding: '10px 8px',
                borderRadius: 12,
                backgroundColor: 'rgba(56,189,248,0.12)',
                border: '1px solid rgba(56,189,248,0.35)',
                fontSize: 14,
                fontWeight: 800,
                color: '#7DD3FC',
              }}
            >
              {item}
            </div>
          ))}
        </div>
      ),
    },
    {
      num: '03',
      title: 'Digital Products & Templates',
      subtitle: 'Build Once · Deliver Forever',
      color: '#A78BFA',
      tag: 'SCALABLE MARGIN',
      body: 'Package Remotion compositions, prompt workflows, and starter repos as paid toolkits.',
      visual: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 12 }}>
          <svg width="68" height="68" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="8" />
            <circle
              cx="40"
              cy="40"
              r="30"
              fill="none"
              stroke="#A78BFA"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="188"
              strokeDashoffset={188 * (1 - 0.9 * interpolate(frame, [40, 120], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))}
              transform="rotate(-90 40 40)"
            />
            <text x="40" y="46" fill="#F8FAFC" fontSize="15" fontWeight="900" textAnchor="middle">~90%</text>
          </svg>
          <div style={{ fontSize: 15, color: '#CBD5E1', lineHeight: 1.35, fontWeight: 600 }}>
            Low marginal cost per copy once your template is built and tested.
          </div>
        </div>
      ),
    },
    {
      num: '04',
      title: 'Affiliates & Lead Generation',
      subtitle: 'Trusted Reviews → Owned Audience',
      color: '#FACC15',
      tag: 'STACKS WITH #1',
      body: 'Demo real tools you actually use and funnel viewers into your newsletter or consulting.',
      visual: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, gap: 8 }}>
          {['Tutorial', '→', 'Trust', '→', 'Newsletter', '→', 'Offer'].map((step, i) => (
            <span
              key={i}
              style={{
                padding: step === '→' ? '0 2px' : '8px 12px',
                borderRadius: 10,
                backgroundColor: step === '→' ? 'transparent' : 'rgba(250,204,21,0.12)',
                border: step === '→' ? 'none' : '1px solid rgba(250,204,21,0.35)',
                color: step === '→' ? '#FACC15' : '#FEF08A',
                fontSize: 14,
                fontWeight: 800,
              }}
            >
              {step}
            </span>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <ChapterHeader
        index="01"
        eyebrow="Monetization Models"
        title="4 Realistic Ways to Earn"
        highlight="With AI"
        accent="#34D399"
        subtitle="Pair automated production with real business models — no overnight hype."
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 24,
        }}
      >
        {cards.map((c, idx) => {
          const enter = spring({
            frame: Math.max(0, frame - idx * 7),
            fps,
            config: { damping: 14, stiffness: 140 },
          });
          const isActive = idx === activeIdx;
          return (
            <div
              key={c.num}
              style={{
                transform: `translateY(${(1 - enter) * 28}px) scale(${isActive ? 1.02 : 0.99})`,
                opacity: enter * (isActive ? 1 : 0.72),
              }}
            >
              <GlassCard
                glowColor={isActive ? c.color : undefined}
                padding={28}
                style={{ minHeight: 252, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span
                        style={{
                          fontFamily: LF_MONO,
                          fontSize: 18,
                          fontWeight: 900,
                          color: '#070B12',
                          backgroundColor: c.color,
                          padding: '4px 11px',
                          borderRadius: 10,
                        }}
                      >
                        {c.num}
                      </span>
                      <span style={{ fontSize: 27, fontWeight: 900, color: '#F8FAFC', letterSpacing: '-0.02em' }}>
                        {c.title}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        letterSpacing: '0.08em',
                        color: c.color,
                        padding: '5px 10px',
                        borderRadius: 8,
                        backgroundColor: `${c.color}1C`,
                        border: `1px solid ${c.color}55`,
                      }}
                    >
                      {c.tag}
                    </span>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: c.color, marginBottom: 6 }}>
                    {c.subtitle}
                  </div>
                  <div style={{ fontSize: 19, color: '#CBD5E1', lineHeight: 1.4 }}>
                    {c.body}
                  </div>
                </div>
                {c.visual}
              </GlassCard>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* CHAPTER 2: 6-STAGE LOCAL PIPELINE ARCHITECTURE BLUEPRINT                   */
/* -------------------------------------------------------------------------- */
export const ArchitectureScene: React.FC<SceneProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stages = [
    { id: '0', file: '0_research.mjs', title: 'Research', tech: 'Gemini / Serper / GH', icon: '🔎', col: '#38BDF8', desc: 'Live web grounding' },
    { id: '1', file: '1_plan.mjs', title: 'Plan JSON', tech: 'LM Studio / Gemma 4', icon: '🧠', col: '#A78BFA', desc: 'Storyboard & script' },
    { id: '2', file: '2_voice.mjs', title: 'Voiceover', tech: 'Kokoro-82M / Edge', icon: '🎙️', col: '#FB7185', desc: 'Chunked local TTS' },
    { id: '3', file: '3_captions.mjs', title: 'Captions', tech: 'Whisper.cpp Local', icon: '⏱️', col: '#FBBF24', desc: 'Exact ms timestamps' },
    { id: '4', file: '4_render.mjs', title: 'Render HD', tech: 'Remotion + React', icon: '🎬', col: '#34D399', desc: 'Code → H.264 MP4' },
    { id: '5', file: '5_upload.mjs', title: 'Upload', tech: 'YouTube Data API v3', icon: '🚀', col: '#60A5FA', desc: 'Private draft first' },
  ];

  // Sweep active highlight across the 6 nodes synced to chapter narration
  const sweepProgress = interpolate(
    frame,
    [durationInFrames * 0.22, durationInFrames * 0.92],
    [0, 5.4],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const activeStage = Math.min(5, Math.floor(sweepProgress));
  const packetPct = (frame % 90) / 90;

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 30 }}>
        <ChapterHeader
          index="02"
          eyebrow="System Architecture"
          title="The Exact 6-Stage"
          highlight="Local Pipeline"
          accent="#22D3EE"
          subtitle="Inside /shorts-pipeline — zero monthly GPU fees on Apple Silicon."
        />
        <div style={{ display: 'flex', gap: 14, marginBottom: 26 }}>
          <PillBadge label="ARM64 Apple Silicon" color="#22D3EE" icon="💻" />
          <PillBadge label="GPU Bill: $0 / mo" color="#34D399" icon="✓" />
        </div>
      </div>

      {/* Main Blueprint Card */}
      <GlassCard glowColor="#22D3EE" padding={42} style={{ position: 'relative' }}>
        {/* Connecting glowing beam behind nodes */}
        <svg
          width="100%"
          height="120"
          viewBox="0 0 1600 120"
          style={{ position: 'absolute', left: 42, right: 42, top: 44, width: 'calc(100% - 84px)', pointerEvents: 'none' }}
        >
          <line x1="90" y1="60" x2="1510" y2="60" stroke="rgba(148,163,184,0.22)" strokeWidth="6" strokeLinecap="round" />
          <line
            x1="90"
            y1="60"
            x2={90 + (activeStage / 5) * 1420}
            y2="60"
            stroke="#22D3EE"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Traveling data packet */}
          <circle
            cx={90 + packetPct * 1420}
            cy="60"
            r="10"
            fill="#FACC15"
            style={{ filter: 'drop-shadow(0 0 12px #FACC15)' }}
          />
        </svg>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 20, position: 'relative', zIndex: 2 }}>
          {stages.map((s, idx) => {
            const enter = spring({
              frame: Math.max(0, frame - idx * 6),
              fps,
              config: { damping: 13, stiffness: 150 },
            });
            const isCurrent = idx === activeStage && frame > durationInFrames * 0.2;
            const isDone = idx < activeStage && frame > durationInFrames * 0.2;
            return (
              <div
                key={s.id}
                style={{
                  transform: `translateY(${(1 - enter) * 32}px) scale(${isCurrent ? 1.05 : 1})`,
                  opacity: enter,
                  background: isCurrent
                    ? `linear-gradient(180deg, ${s.col}26 0%, rgba(12,17,29,0.96) 100%)`
                    : 'rgba(10, 15, 26, 0.88)',
                  border: isCurrent
                    ? `2px solid ${s.col}`
                    : isDone
                      ? `1.5px solid ${s.col}66`
                      : '1.5px solid rgba(148,163,184,0.2)',
                  borderRadius: 22,
                  padding: '24px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 12,
                  boxShadow: isCurrent ? `0 0 36px ${s.col}44` : 'none',
                }}
              >
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 20,
                    backgroundColor: `${s.col}22`,
                    border: `2px solid ${s.col}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 34,
                  }}
                >
                  {s.icon}
                </div>

                <div
                  style={{
                    fontFamily: LF_MONO,
                    fontSize: 13,
                    fontWeight: 800,
                    color: s.col,
                    backgroundColor: `${s.col}1A`,
                    padding: '4px 10px',
                    borderRadius: 8,
                  }}
                >
                  {s.file}
                </div>

                <div style={{ fontSize: 24, fontWeight: 900, color: '#F8FAFC', letterSpacing: '-0.02em' }}>
                  {s.title}
                </div>

                <div style={{ fontSize: 15, fontWeight: 700, color: '#CBD5E1' }}>
                  {s.tech}
                </div>

                <div style={{ fontSize: 14, color: '#94A3B8', fontWeight: 500 }}>
                  {s.desc}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Artifact Flow Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 34,
            paddingTop: 22,
            borderTop: '1px solid rgba(148,163,184,0.16)',
            fontFamily: LF_MONO,
            fontSize: 16,
            color: '#94A3B8',
          }}
        >
          <span>INPUT: <strong style={{ color: '#F8FAFC' }}>"Topic / Idea"</strong></span>
          <span style={{ color: '#22D3EE' }}>→</span>
          <span>data/<strong style={{ color: '#A78BFA' }}>{'<slug>.json'}</strong></span>
          <span style={{ color: '#22D3EE' }}>→</span>
          <span>public/<strong style={{ color: '#FB7185' }}>{'<slug>.wav'}</strong></span>
          <span style={{ color: '#22D3EE' }}>→</span>
          <span>output/<strong style={{ color: '#34D399' }}>{'<slug>.mp4'}</strong></span>
          <span style={{ color: '#22D3EE' }}>→</span>
          <span>YouTube: <strong style={{ color: '#FACC15' }}>PRIVATE</strong></span>
        </div>
      </GlassCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* CHAPTER 3: STAGES 0 & 1 — RESEARCH & STORYBOARD JSON                       */
/* -------------------------------------------------------------------------- */
export const PlanScene: React.FC<SceneProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cmd = 'node pipeline/1_plan.mjs --idea "Earn money with AI"';
  const typedLen = Math.min(cmd.length, Math.floor(interpolate(frame, [6, 70], [0, cmd.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })));

  // Also polish PlanScene jsonLines timing + clean terminal animation
  const logs = [
    { at: Math.round(durationInFrames * 0.14), text: '[0/5 Research] Checking GEMINI_API_KEY Google Search...', col: '#38BDF8' },
    { at: Math.round(durationInFrames * 0.22), text: '[0/5 Research] Fallback chain: Serper → GitHub / HN / Wiki', col: '#94A3B8' },
    { at: Math.round(durationInFrames * 0.34), text: '[0/5 Research] Verified facts locked (zero hallucinated cmds)', col: '#34D399' },
    { at: Math.round(durationInFrames * 0.50), text: '[1/5 Plan] Calling LM Studio (Gemma 4) @ 127.0.0.1:1235', col: '#A78BFA' },
    { at: Math.round(durationInFrames * 0.68), text: '[1/5 Plan] Saved → data/ai-money-pipeline-guide.json', col: '#FACC15' },
  ];

  const jsonLines = [
    '{',
    '  "slug": "ai-money-pipeline-guide",',
    '  "composition": "AiMoneyPipelineVideo",',
    '  "brandHandle": "@Aawadallah",',
    '  "hookBadge": "AI INCOME + PIPELINE DEEP DIVE",',
    '  "voiceoverScript": "Everyone talks about making...",',
    '  "resultRows": [',
    '    { "label": "0 · Research", "status": "ok" },',
    '    { "label": "1 · Plan",     "status": "ok" },',
    '    { "label": "5 · Upload",   "status": "warn" }',
    '  ],',
    '  "youtube": {',
    '    "title": "How to Earn Money With AI...",',
    '    "tags": ["ai", "remotion", "local ai"]',
    '  }',
    '}',
  ];

  const visibleJsonLines = Math.min(
    jsonLines.length,
    Math.floor(interpolate(frame, [durationInFrames * 0.28, durationInFrames * 0.85], [0, jsonLines.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))
  );

  const leftIn = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  const rightIn = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 14, stiffness: 140 } });

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <ChapterHeader
        index="03"
        eyebrow="Stages 0 & 1 · Grounded Planning"
        title="Verify Facts First, Then"
        highlight="Generate JSON"
        accent="#A78BFA"
        subtitle="Live web grounding keeps every script accurate before a single frame renders."
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: 28 }}>
        {/* Left: Live Terminal + Grounding Fallback */}
        <div style={{ opacity: leftIn, transform: `translateY(${(1 - leftIn) * 26}px)`, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <GlassCard glowColor="#38BDF8" padding={0} style={{ overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 20px', backgroundColor: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(148,163,184,0.14)' }}>
              <span style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#FB7185' }} />
              <span style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#FBBF24' }} />
              <span style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: '#34D399' }} />
              <span style={{ fontFamily: LF_MONO, fontSize: 14, color: '#94A3B8', marginLeft: 10 }}>
                zsh — shorts-pipeline
              </span>
            </div>
            <div style={{ padding: '24px 26px', fontFamily: LF_MONO, fontSize: 19, lineHeight: 1.75, minHeight: 330 }}>
              <div style={{ color: '#F8FAFC' }}>
                <span style={{ color: '#34D399' }}>❯ </span>
                {cmd.slice(0, typedLen)}
                <span style={{ display: 'inline-block', width: 10, height: 22, backgroundColor: frame % 24 < 12 ? '#38BDF8' : 'transparent', verticalAlign: 'middle', marginLeft: 3 }} />
              </div>
              <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {logs.map((l) =>
                  frame >= l.at ? (
                    <div key={l.text} style={{ color: l.col, fontSize: 17 }}>
                      {l.text}
                    </div>
                  ) : null
                )}
              </div>
            </div>
          </GlassCard>

          {/* 3-Tier Grounding Badges */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            {[
              { tier: 'TIER 1', name: 'Gemini Search', col: '#38BDF8', sub: 'Native grounding' },
              { tier: 'TIER 2', name: 'Serper API', col: '#A78BFA', sub: 'Google SERP JSON' },
              { tier: 'TIER 3', name: 'Keyless Free', col: '#34D399', sub: 'GitHub · HN · Wiki' },
            ].map((t) => (
              <GlassCard key={t.tier} padding={18} style={{ textAlign: 'center', borderColor: `${t.col}55` }}>
                <div style={{ fontFamily: LF_MONO, fontSize: 12, fontWeight: 800, color: t.col }}>{t.tier}</div>
                <div style={{ fontSize: 19, fontWeight: 900, color: '#F8FAFC', marginTop: 4 }}>{t.name}</div>
                <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 2 }}>{t.sub}</div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Right: Structured Storyboard JSON Streaming */}
        <div style={{ opacity: rightIn, transform: `translateY(${(1 - rightIn) * 26}px)` }}>
          <GlassCard glowColor="#A78BFA" padding={0} style={{ overflow: 'hidden', height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 22px', backgroundColor: 'rgba(167,139,250,0.08)', borderBottom: '1px solid rgba(167,139,250,0.22)' }}>
              <span style={{ fontFamily: LF_MONO, fontSize: 15, fontWeight: 800, color: '#DDD6FE' }}>
                data/ai-money-pipeline-guide.json
              </span>
              <span style={{ fontFamily: LF_MONO, fontSize: 12, fontWeight: 800, color: '#34D399', backgroundColor: 'rgba(52,211,153,0.14)', padding: '4px 10px', borderRadius: 6 }}>
                VALID JSON
              </span>
            </div>
            <div style={{ padding: '22px 26px', fontFamily: LF_MONO, fontSize: 18, lineHeight: 1.62 }}>
              {jsonLines.slice(0, visibleJsonLines).map((line, i) => {
                const isLatest = i === visibleJsonLines - 1;
                const keyMatch = line.match(/^(\s*)"([^"]+)":(.*)$/);
                return (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      gap: 16,
                      backgroundColor: isLatest ? 'rgba(167,139,250,0.16)' : 'transparent',
                      borderRadius: 6,
                      padding: '1px 6px',
                    }}
                  >
                    <span style={{ color: '#475569', width: 26, textAlign: 'right', flexShrink: 0 }}>{i + 1}</span>
                    {keyMatch ? (
                      <span style={{ whiteSpace: 'pre' }}>
                        {keyMatch[1]}
                        <span style={{ color: '#7DD3FC' }}>"{keyMatch[2]}"</span>
                        <span style={{ color: '#94A3B8' }}>:</span>
                        <span style={{ color: keyMatch[3].includes('"ok"') ? '#34D399' : keyMatch[3].includes('"warn"') ? '#FBBF24' : '#FDE68A' }}>
                          {keyMatch[3]}
                        </span>
                      </span>
                    ) : (
                      <span style={{ color: '#CBD5E1', whiteSpace: 'pre' }}>{line}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
