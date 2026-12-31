import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

interface SvgProps {
  size?: number;
  startFrame?: number;
}

/**
 * Animated V60 Pour-Over Brewer (Neo-Brutalist thick ink lines + live pour + steam + rising carafe level)
 */
export const V60Svg: React.FC<SvgProps> = ({ size = 280, startFrame = 0 }) => {
  const frame = Math.max(0, useCurrentFrame() - startFrame);

  // Repeating gentle pour cycle
  const cycle = (frame % 90) / 90;
  const fillHeight = interpolate(frame, [0, 120], [18, 62], {
    extrapolateRight: 'clamp',
  });
  const streamOpacity = cycle < 0.85 ? 1 : 0.25;
  const steamOffset = (frame * 1.4) % 28;
  const steamOpacity = interpolate(steamOffset, [0, 14, 28], [0, 0.85, 0]);
  const kettleTilt = Math.sin(frame * 0.08) * 3;
  const dripY = 175 + ((frame * 6) % 52);

  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 240 276"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Gooseneck Kettle Spout Pouring */}
      <g transform={`rotate(${kettleTilt} 195 36)`}>
        <path
          d="M218 28 C196 28, 175 18, 154 28 C142 34, 134 44, 124 50"
          stroke="#0D0D0D"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M218 28 C196 28, 175 18, 154 28 C142 34, 134 44, 124 50"
          stroke="#52A7B8"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>

      {/* Water Stream */}
      <path
        d={`M122 54 Q${120 + Math.sin(frame * 0.3) * 3} 74 120 96`}
        stroke="#78350F"
        strokeWidth="5"
        strokeLinecap="round"
        opacity={streamOpacity}
      />
      <path
        d={`M122 54 Q${120 + Math.sin(frame * 0.3) * 3} 74 120 96`}
        stroke="#38BDF8"
        strokeWidth="3"
        strokeLinecap="round"
        opacity={streamOpacity * 0.75}
      />

      {/* Rising Steam Curls */}
      <g opacity={steamOpacity}>
        <path
          d={`M98 ${92 - steamOffset} C92 ${80 - steamOffset}, 104 ${70 - steamOffset}, 98 ${58 - steamOffset}`}
          stroke="#0D0D0D"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.35"
        />
        <path
          d={`M142 ${90 - steamOffset} C136 ${78 - steamOffset}, 148 ${68 - steamOffset}, 142 ${56 - steamOffset}`}
          stroke="#0D0D0D"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.35"
        />
      </g>

      {/* Glass Server / Carafe */}
      <clipPath id="v60-carafe-clip">
        <path d="M74 176 L166 176 L184 242 C186 250 180 258 172 258 L68 258 C60 258 54 250 56 242 Z" />
      </clipPath>

      {/* Carafe Hard Shadow */}
      <path
        d="M78 180 L170 180 L188 246 C190 254 184 262 176 262 L72 262 C64 262 58 254 60 246 Z"
        fill="#0D0D0D"
      />
      {/* Carafe Body */}
      <path
        d="M74 176 L166 176 L184 242 C186 250 180 258 172 258 L68 258 C60 258 54 250 56 242 Z"
        fill="#FFFFFF"
        stroke="#0D0D0D"
        strokeWidth="5"
        strokeLinejoin="round"
      />

      {/* Rising Brewed Coffee Inside Carafe */}
      <g clipPath="url(#v60-carafe-clip)">
        <rect
          x="48"
          y={258 - fillHeight}
          width="144"
          height={fillHeight + 8}
          fill="#92400E"
        />
        <ellipse
          cx="120"
          cy={258 - fillHeight}
          rx="62"
          ry="6"
          fill="#B45309"
        />
      </g>

      {/* Drip Falling into Coffee */}
      <circle cx="120" cy={Math.min(dripY, 252 - fillHeight)} r="4" fill="#78350F" />

      {/* Glass Handle */}
      <path
        d="M174 190 C206 190, 206 238, 180 240"
        stroke="#0D0D0D"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Carafe Measurement Ticks */}
      <line x1="76" y1="210" x2="90" y2="210" stroke="#0D0D0D" strokeWidth="3" strokeLinecap="round" />
      <line x1="72" y1="226" x2="88" y2="226" stroke="#0D0D0D" strokeWidth="3" strokeLinecap="round" />

      {/* V60 Ceramic Base Lip */}
      <rect
        x="62"
        y="164"
        width="116"
        height="14"
        rx="7"
        fill="#FFFFFF"
        stroke="#0D0D0D"
        strokeWidth="5"
      />

      {/* V60 Ribbed Cone */}
      <path
        d="M52 88 L188 88 L142 164 L98 164 Z"
        fill="#F4EFE6"
        stroke="#0D0D0D"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {/* Coffee Filter Rim */}
      <path d="M58 88 L74 72 L166 72 L182 88 Z" fill="#FDE68A" stroke="#0D0D0D" strokeWidth="4" strokeLinejoin="round" />
      {/* Spiral V60 Ribs */}
      <path d="M84 94 C94 118, 102 138, 110 158" stroke="#0D0D0D" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
      <path d="M120 94 C120 118, 120 138, 120 158" stroke="#0D0D0D" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
      <path d="M156 94 C146 118, 138 138, 130 158" stroke="#0D0D0D" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />

      {/* V60 Ceramic Handle */}
      <path
        d="M178 96 C206 96, 206 144, 152 148"
        stroke="#0D0D0D"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M178 96 C206 96, 206 144, 152 148"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
};

/**
 * Animated AeroPress Brewer (Neo-Brutalist thick ink lines + descending plunger + rich espresso fill)
 */
export const AeroPressSvg: React.FC<SvgProps> = ({ size = 280, startFrame = 0 }) => {
  const frame = Math.max(0, useCurrentFrame() - startFrame);

  // Smooth repeating press cycle (plunger pushes down, extracts rich coffee)
  const rawCycle = (frame % 110) / 110;
  const pressProgress = interpolate(rawCycle, [0, 0.7, 0.9, 1], [0, 1, 1, 0], {
    extrapolateRight: 'clamp',
  });
  const plungerY = interpolate(pressProgress, [0, 1], [0, 56]);
  const mugFill = interpolate(pressProgress, [0, 0.75, 1], [14, 46, 46]);
  const streamOpacity = rawCycle > 0.08 && rawCycle < 0.78 ? 1 : 0;

  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 240 276"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Mug Hard Shadow */}
      <rect x="74" y="196" width="96" height="66" rx="14" fill="#0D0D0D" />
      {/* Mug Handle */}
      <path
        d="M166 208 C196 208, 196 244, 166 244"
        stroke="#0D0D0D"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M166 208 C196 208, 196 244, 166 244"
        stroke="#52A7B8"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Mug Clip & Body */}
      <clipPath id="aero-mug-clip">
        <rect x="70" y="192" width="96" height="66" rx="14" />
      </clipPath>
      <rect
        x="70"
        y="192"
        width="96"
        height="66"
        rx="14"
        fill="#FFFFFF"
        stroke="#0D0D0D"
        strokeWidth="5"
      />
      <g clipPath="url(#aero-mug-clip)">
        <rect
          x="68"
          y={258 - mugFill}
          width="100"
          height={mugFill + 8}
          fill="#451A03"
        />
        <ellipse cx="118" cy={258 - mugFill} rx="46" ry="5" fill="#78350F" />
      </g>

      {/* Pressurized Coffee Stream into Mug */}
      <g opacity={streamOpacity}>
        <line x1="112" y1="184" x2="112" y2={256 - mugFill} stroke="#451A03" strokeWidth="5" />
        <line x1="124" y1="184" x2="124" y2={256 - mugFill} stroke="#451A03" strokeWidth="4" />
      </g>

      {/* AeroPress Filter Cap */}
      <rect
        x="68"
        y="174"
        width="100"
        height="16"
        rx="5"
        fill="#162C4E"
        stroke="#0D0D0D"
        strokeWidth="5"
      />

      {/* AeroPress Main Chamber */}
      <rect
        x="76"
        y="84"
        width="84"
        height="90"
        rx="6"
        fill="#CBD5E1"
        stroke="#0D0D0D"
        strokeWidth="5"
      />
      {/* Coffee Level Inside Chamber */}
      <rect
        x="79"
        y={104 + plungerY * 0.85}
        width="78"
        height={Math.max(12, 68 - plungerY * 0.85)}
        fill="#78350F"
        opacity="0.9"
      />
      {/* Chamber Numbers */}
      <text x="86" y="114" fill="#0D0D0D" fontSize="14" fontWeight="900" fontFamily="sans-serif">
        4
      </text>
      <text x="86" y="136" fill="#0D0D0D" fontSize="14" fontWeight="900" fontFamily="sans-serif">
        3
      </text>
      <text x="86" y="158" fill="#0D0D0D" fontSize="14" fontWeight="900" fontFamily="sans-serif">
        2
      </text>

      {/* Chamber Base Flanges */}
      <rect
        x="60"
        y="164"
        width="116"
        height="10"
        rx="4"
        fill="#1E293B"
        stroke="#0D0D0D"
        strokeWidth="4"
      />

      {/* Moving Plunger Assembly */}
      <g transform={`translate(0, ${plungerY})`}>
        {/* Rubber Seal */}
        <rect
          x="80"
          y="94"
          width="76"
          height="14"
          rx="4"
          fill="#0D0D0D"
        />
        {/* Plunger Shaft */}
        <rect
          x="86"
          y="26"
          width="64"
          height="68"
          rx="4"
          fill="#94A3B8"
          stroke="#0D0D0D"
          strokeWidth="5"
        />
        {/* Plunger Top Handle */}
        <rect
          x="66"
          y="14"
          width="104"
          height="18"
          rx="9"
          fill="#52A7B8"
          stroke="#0D0D0D"
          strokeWidth="5"
        />
        {/* Downward Force Arrow */}
        <path
          d="M118 -4 L118 8"
          stroke="#EF4444"
          strokeWidth="4"
          strokeLinecap="round"
          opacity={streamOpacity}
        />
      </g>
    </svg>
  );
};
