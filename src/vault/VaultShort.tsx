import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Captions, makeChunks } from "../inkbeat/core/captions";
import { useFonts } from "../inkbeat/core/frame";
import { CAM_BEATS, VAULT_ACCENT, VAULT_DURATION, VAULT_FPS, VAULT_WORDS } from "./vaultData";

const CHUNKS = makeChunks(VAULT_WORDS, VAULT_DURATION / VAULT_FPS);
const INK = "#120e18";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const easeInOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

function sampleCam(t: number) {
  let i = 0;
  while (i < CAM_BEATS.length - 2 && CAM_BEATS[i + 1].t <= t) i++;
  const a = CAM_BEATS[i];
  const b = CAM_BEATS[i + 1];
  const span = Math.max(0.05, b.t - a.t);
  const u = clamp((t - a.t) / span, 0, 1);
  const e = easeInOut(u);
  const drift = Math.sin(t * 2.1) * 6;
  const shakeEnv = a.shake ? Math.max(0, 1 - (t - a.t) / 0.28) * a.shake : 0;
  const sx = Math.sin(t * 73) * shakeEnv;
  const sy = Math.cos(t * 89) * shakeEnv;
  return {
    zoom: a.zoom + (b.zoom - a.zoom) * e,
    x: a.x + (b.x - a.x) * e + drift + sx,
    y: a.y + (b.y - a.y) * e + Math.cos(t * 1.7) * 5 + sy,
    roll: a.roll + (b.roll - a.roll) * e,
  };
}

/** Crisp Odd Inks 2D character with thick black outlines & expressive acting */
const InkCharacter: React.FC<{
  x: number;
  y: number;
  scale?: number;
  armLAngle?: number;
  armRAngle?: number;
  headTilt?: number;
  sweat?: boolean;
  holdingTorch?: boolean;
  t: number;
}> = ({ x, y, scale = 1, armLAngle = 15, armRAngle = -25, headTilt = 0, sweat = true, holdingTorch = false, t }) => {
  const breathe = Math.sin(t * 5) * 3;
  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${scale})`}>
      {/* Legs */}
      <path d="M -28 110 L -36 220 M 28 110 L 36 220" stroke={INK} strokeWidth={24} strokeLinecap="round" />
      <path d="M -28 110 L -36 220 M 28 110 L 36 220" stroke="#2c3444" strokeWidth={13} strokeLinecap="round" />
      {/* Boots */}
      <ellipse cx={-38} cy={226} rx={20} ry={11} fill="#1f242d" stroke={INK} strokeWidth={5} />
      <ellipse cx={38} cy={226} rx={20} ry={11} fill="#1f242d" stroke={INK} strokeWidth={5} />

      {/* Back Arm */}
      <g transform={`translate(-46, 16) rotate(${armLAngle})`}>
        <path d="M 0 0 L -18 88" stroke={INK} strokeWidth={22} strokeLinecap="round" />
        <path d="M 0 0 L -18 88" stroke="#4d5b70" strokeWidth={12} strokeLinecap="round" />
        <circle cx={-18} cy={92} r={13} fill="#e8b89a" stroke={INK} strokeWidth={5} />
      </g>

      {/* Torso (desaturated jacket) */}
      <rect x={-48} y={0} width={96} height={118} rx={24} fill="#506078" stroke={INK} strokeWidth={6} />
      <path d="M -12 4 L 0 42 L 12 4" fill="#d9dfe8" stroke={INK} strokeWidth={4} />

      {/* Head */}
      <g transform={`translate(0, -14) rotate(${headTilt})`}>
        <ellipse cx={0} cy={-44} rx={52} ry={56} fill="#f0c3a5" stroke={INK} strokeWidth={6} />
        {/* Hair */}
        <path d="M -52 -52 Q -46 -110 4 -108 Q 52 -104 52 -50 Q 25 -72 -8 -68 Q -34 -66 -52 -52 Z" fill="#231c29" stroke={INK} strokeWidth={5} />
        {/* Eyes */}
        <ellipse cx={-16} cy={-44} rx={10} ry={12} fill="#fff" stroke={INK} strokeWidth={4} />
        <ellipse cx={20} cy={-44} rx={10} ry={12} fill="#fff" stroke={INK} strokeWidth={4} />
        <circle cx={-13} cy={-43} r={4.5} fill={INK} />
        <circle cx={23} cy={-43} r={4.5} fill={INK} />
        {/* Tense brows */}
        <path d="M -30 -60 L -6 -54 M 8 -54 L 32 -60" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        {/* Mouth */}
        <ellipse cx={2} cy={-16} rx={11} ry={7} fill="#5e1b26" stroke={INK} strokeWidth={4} />
        {/* Sweat drop */}
        {sweat ? (
          <path d="M -42 -62 Q -50 -48 -42 -42 Q -34 -48 -42 -62 Z" fill="#8ce8ff" stroke={INK} strokeWidth={3} />
        ) : null}
      </g>

      {/* Front Arm */}
      <g transform={`translate(46, 18) rotate(${armRAngle})`}>
        <path d="M 0 0 L 22 86" stroke={INK} strokeWidth={22} strokeLinecap="round" />
        <path d="M 0 0 L 22 86" stroke="#5d6f8a" strokeWidth={12} strokeLinecap="round" />
        <circle cx={22} cy={90} r={13} fill="#e8b89a" stroke={INK} strokeWidth={5} />
        {holdingTorch ? (
          <g transform="translate(22, 90) rotate(22)">
            <rect x={-10} y={-28} width={20} height={64} rx={6} fill="#d94f3d" stroke={INK} strokeWidth={4} />
            <path d="M 0 -28 L 0 -54 L 34 -72" fill="none" stroke="#9ea8b8" strokeWidth={8} strokeLinecap="round" />
            {/* Torch plasma flame */}
            <polygon
              points={`34,-72 ${88 + Math.sin(t * 45) * 10},-86 ${72 + Math.cos(t * 37) * 8},-62`}
              fill="#fff3b0"
              stroke="#ff7b29"
              strokeWidth={4}
            />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/** Top-left or close-up O2 pressure gauge */
const O2Gauge: React.FC<{ x: number; y: number; scale?: number; level: number; secLeft: number; t: number }> = ({
  x,
  y,
  scale = 1,
  level,
  secLeft,
  t,
}) => {
  const pulse = secLeft <= 60 ? 0.65 + 0.35 * Math.sin(t * 14) : 1;
  const angle = -130 + level * 260;
  const mm = String(Math.floor(secLeft / 60)).padStart(2, "0");
  const ss = String(Math.max(0, Math.floor(secLeft % 60))).padStart(2, "0");
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <circle cx={0} cy={0} r={115} fill="#2a323f" stroke={INK} strokeWidth={9} />
      <circle cx={0} cy={0} r={94} fill="#eef3f8" stroke={INK} strokeWidth={5} />
      {/* Danger red arc */}
      <path d="M -68 42 A 78 78 0 0 1 -10 -77" fill="none" stroke="#ff384c" strokeWidth={16} opacity={pulse} />
      {/* Needle */}
      <g transform={`rotate(${angle})`}>
        <polygon points="-6,14 6,14 0,-78" fill="#e62e42" stroke={INK} strokeWidth={3} />
      </g>
      <circle cx={0} cy={0} r={12} fill="#363e4a" stroke={INK} strokeWidth={4} />
      <rect x={-52} y={32} width={104} height={36} rx={8} fill="#141820" stroke={INK} strokeWidth={3} />
      <text
        x={0}
        y={58}
        textAnchor="middle"
        fill="#ff4558"
        fontSize={26}
        fontWeight={900}
        fontFamily="monospace"
        opacity={pulse}
      >
        {mm}:{ss}
      </text>
      <text x={0} y={-44} textAnchor="middle" fill={INK} fontSize={22} fontWeight={900} fontFamily="sans-serif">
        O₂
      </text>
    </g>
  );
};

/** Bold Odd Inks on-screen curiosity / punch text */
const HookBanner: React.FC<{ text: string; color?: string; t: number; start: number; end: number }> = ({
  text,
  color = "#ffd166",
  t,
  start,
  end,
}) => {
  if (t < start || t > end) return null;
  const age = t - start;
  const pop = age < 0.14 ? 0.75 + (age / 0.14) * 0.32 : 1.0;
  return (
    <div
      style={{
        position: "absolute",
        top: 150,
        left: 60,
        right: 60,
        textAlign: "center",
        transform: `scale(${pop})`,
        fontFamily: "Poppins, sans-serif",
        fontWeight: 800,
        fontSize: 66,
        lineHeight: 1.05,
        letterSpacing: 1,
        color,
        WebkitTextStroke: "14px #120e18",
        paintOrder: "stroke fill",
        textShadow: "0 10px 0 #120e18",
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
};

export const VaultShort: React.FC = () => {
  const ready = useFonts();
  const f = useCurrentFrame();
  if (!ready) return <AbsoluteFill style={{ background: "#141923" }} />;

  const t = f / VAULT_FPS;
  const cam = sampleCam(t);

  // Act determinations
  const isAct1 = t < 3.74;
  const isAct2 = t >= 3.74 && t < 9.53;
  const isAct3 = t >= 9.53 && t < 15.72;
  const isAct4 = t >= 15.72 && t < 22.97;
  const isAct5 = t >= 22.97;

  // O2 countdown logic
  const o2Seconds =
    t < 4.5
      ? 120 - t * 1.2
      : t < 9.5
      ? 114 - ((t - 4.5) / 5.0) * 62
      : t < 22.9
      ? 52 - (t - 9.5) * 2.8
      : Math.max(1, 10 - (t - 22.9) * 1.8);
  const o2Level = clamp(o2Seconds / 120, 0.03, 1);

  // Flood height in Act 3
  const floodProgress = isAct3 ? clamp((t - 10.2) / 4.2, 0, 1) : 0;
  const floodY = 1720 - floodProgress * 460;

  // Sparks in Act 2
  const sparks = isAct2
    ? Array.from({ length: 18 }, (_, i) => {
        const phase = (t * 3.4 + i * 0.23) % 1;
        const ang = -0.9 + (i % 7) * 0.28 + Math.sin(i * 4.1) * 0.2;
        const dist = phase * 340;
        return {
          x: 690 + Math.cos(ang) * dist,
          y: 960 + Math.sin(ang) * dist + phase * phase * 180,
          op: 1 - phase,
          len: 18 + (i % 3) * 10,
        };
      })
    : [];

  // Background tint per mood
  const bg = isAct4 || isAct5 ? "#0c1230" : isAct2 ? "#1e1b22" : "#1d2530";

  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      {/* Camera Transform Layer */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.zoom}) rotate(${cam.roll}deg)`,
          transformOrigin: "540px 960px",
        }}
      >
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          {/* ACTS 1-3: STEEL BANK VAULT INTERIOR */}
          {(isAct1 || isAct2 || isAct3) && (
            <g>
              {/* Vault walls & concrete panels */}
              <rect x={-200} y={-200} width={1480} height={2320} fill="#26303d" />
              <path d="M 140 -100 L 140 1650 M 940 -100 L 940 1650" stroke="#181f29" strokeWidth={8} />
              <rect x={-200} y={1480} width={1480} height={600} fill="#1b222c" stroke={INK} strokeWidth={8} />

              {/* Overhead Sprinkler Pipe */}
              <rect x={-100} y={240} width={1280} height={38} fill="#4c5a6b" stroke={INK} strokeWidth={6} />
              <rect x={490} y={278} width={44} height={42} fill="#6b7a8c" stroke={INK} strokeWidth={5} />

              {/* Massive Circular Vault Door */}
              <g transform="translate(690, 960)">
                <circle cx={0} cy={0} r={340} fill="#3e4b5c" stroke={INK} strokeWidth={12} />
                <circle cx={0} cy={0} r={280} fill="#506075" stroke={INK} strokeWidth={8} />
                <circle cx={0} cy={0} r={90} fill="#2b3442" stroke={INK} strokeWidth={8} />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <line
                    key={deg}
                    x1={0}
                    y1={0}
                    x2={Math.cos((deg * Math.PI) / 180) * 240}
                    y2={Math.sin((deg * Math.PI) / 180) * 240}
                    stroke={INK}
                    strokeWidth={14}
                    strokeLinecap="round"
                  />
                ))}
                <circle cx={0} cy={0} r={44} fill="#8a99ad" stroke={INK} strokeWidth={6} />
              </g>

              {/* Wall Keypad */}
              <g transform="translate(930, 920)">
                <rect x={-48} y={-74} width={96} height={148} rx={12} fill="#2d3745" stroke={INK} strokeWidth={6} />
                <rect
                  x={-32}
                  y={-54}
                  width={64}
                  height={32}
                  rx={4}
                  fill={isAct3 && t > 13.5 ? "#1c1218" : "#ff3b4e"}
                  stroke={INK}
                  strokeWidth={4}
                />
                {/* Keypad buttons */}
                {[0, 1, 2].map((r) =>
                  [0, 1, 2].map((c) => (
                    <rect
                      key={`${r}-${c}`}
                      x={-28 + c * 22}
                      y={-8 + r * 22}
                      width={14}
                      height={14}
                      rx={3}
                      fill="#8b9bb0"
                      stroke={INK}
                      strokeWidth={2}
                    />
                  ))
                )}
              </g>

              {/* O2 Gauge on Left Wall */}
              <O2Gauge x={230} y={690} scale={1.15} level={o2Level} secLeft={o2Seconds} t={t} />

              {/* Character Acting per Act */}
              {isAct1 && (
                <InkCharacter
                  x={430}
                  y={1210}
                  scale={1.35}
                  armLAngle={-55 + Math.sin(t * 16) * 22}
                  armRAngle={-65 + Math.cos(t * 16) * 24}
                  headTilt={-6}
                  t={t}
                />
              )}

              {isAct2 && (
                <>
                  {/* Warm torch light glow */}
                  <circle cx={690} cy={960} r={320} fill="#ff8c2b" opacity={0.18 + Math.sin(t * 32) * 0.05} />
                  {/* Glowing molten cut line */}
                  <path
                    d="M 620 900 Q 670 940 710 1010"
                    fill="none"
                    stroke="#ffaa33"
                    strokeWidth={14}
                    strokeLinecap="round"
                  />
                  <path
                    d="M 620 900 Q 670 940 710 1010"
                    fill="none"
                    stroke="#fff7cc"
                    strokeWidth={5}
                    strokeLinecap="round"
                  />
                  <InkCharacter
                    x={430}
                    y={1210}
                    scale={1.35}
                    armLAngle={20}
                    armRAngle={-72}
                    headTilt={5}
                    holdingTorch
                    t={t}
                  />
                  {/* Sparks */}
                  {sparks.map((s, idx) => (
                    <line
                      key={idx}
                      x1={s.x}
                      y1={s.y}
                      x2={s.x + s.len}
                      y2={s.y + s.len * 0.6}
                      stroke="#ffe680"
                      strokeWidth={6}
                      strokeLinecap="round"
                      opacity={s.op}
                    />
                  ))}
                </>
              )}

              {isAct3 && (
                <>
                  {/* Water jet from cracked pipe */}
                  <path
                    d={`M 512 318 Q ${512 + Math.sin(t * 25) * 14} 900 512 ${floodY + 20}`}
                    fill="none"
                    stroke="#5ce1ff"
                    strokeWidth={34}
                    opacity={0.85}
                  />
                  <path
                    d={`M 512 318 Q ${512 + Math.sin(t * 25) * 14} 900 512 ${floodY + 20}`}
                    fill="none"
                    stroke="#d9fbff"
                    strokeWidth={12}
                    opacity={0.9}
                  />
                  <InkCharacter
                    x={410}
                    y={1210}
                    scale={1.35}
                    armLAngle={-30}
                    armRAngle={-120}
                    headTilt={-12}
                    t={t}
                  />
                  {/* Rising Translucent Flood Water */}
                  <path
                    d={`M -200 ${floodY} Q 150 ${floodY - 26 * Math.sin(t * 5)} 540 ${floodY} T 1280 ${floodY} L 1280 2100 L -200 2100 Z`}
                    fill="#1da8c9"
                    opacity={0.78}
                    stroke={INK}
                    strokeWidth={7}
                  />
                  {/* Electric arcs frying keypad */}
                  {t > 13.0 && (
                    <g stroke="#7df9ff" strokeWidth={7} fill="none" strokeLinecap="round">
                      <polyline
                        points={`930,920 ${890 + Math.sin(t * 60) * 20},870 960,830 ${910 + Math.cos(t * 50) * 25},780`}
                      />
                      <polyline
                        points={`930,940 ${980 + Math.cos(t * 55) * 18},990 900,1040`}
                        stroke="#fff066"
                      />
                    </g>
                  )}
                </>
              )}
            </g>
          )}

          {/* ACT 4: CHAIR + CEILING VENT -> LASER-GRID HALLWAY */}
          {isAct4 && (
            <g>
              {t < 19.6 ? (
                /* Climbing into ceiling vent */
                <g>
                  <rect x={-200} y={-200} width={1480} height={2320} fill="#182138" />
                  {/* Ceiling & Open Vent Shaft */}
                  <rect x={-200} y={-200} width={1480} height={540} fill="#0e1424" stroke={INK} strokeWidth={8} />
                  <rect x={360} y={140} width={360} height={220} fill="#090d1a" stroke={INK} strokeWidth={8} />
                  {/* Hanging Vent Grate */}
                  <g transform="translate(720, 340) rotate(68)">
                    <rect x={0} y={0} width={200} height={22} fill="#6b7a8c" stroke={INK} strokeWidth={5} />
                  </g>
                  {/* Steel Chair below */}
                  <g transform="translate(540, 1340)">
                    <rect x={-90} y={0} width={180} height={22} rx={6} fill="#6b7a8c" stroke={INK} strokeWidth={6} />
                    <line x1={-70} y1={22} x2={-85} y2={220} stroke={INK} strokeWidth={14} strokeLinecap="round" />
                    <line x1={70} y1={22} x2={85} y2={220} stroke={INK} strokeWidth={14} strokeLinecap="round" />
                  </g>
                  <InkCharacter
                    x={540}
                    y={920 - clamp((t - 17.2) / 2.2, 0, 1) * 320}
                    scale={1.3}
                    armLAngle={-140}
                    armRAngle={140}
                    headTilt={-14}
                    t={t}
                  />
                </g>
              ) : (
                /* Dark Ultramarine Laser-Grid Hallway */
                <g>
                  <rect x={-200} y={-200} width={1480} height={2320} fill="#0b112b" />
                  {/* Perspective Corridor Lines */}
                  <polygon points="0,0 1080,0 740,720 340,720" fill="#131c45" stroke={INK} strokeWidth={6} />
                  <polygon points="0,1920 1080,1920 740,1220 340,1220" fill="#0f1738" stroke={INK} strokeWidth={6} />
                  <rect x={340} y={720} width={400} height={500} fill="#070b1f" stroke={INK} strokeWidth={6} />

                  {/* Glowing Red Security Lasers */}
                  {[
                    [40, 640, 1040, 820],
                    [1040, 620, 40, 940],
                    [60, 1020, 1020, 1140],
                    [120, 1320, 960, 1240],
                    [340, 740, 740, 1200],
                    [740, 740, 340, 1200],
                  ].map(([x1, y1, x2, y2], idx) => (
                    <g key={idx}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#ff1a3c"
                        strokeWidth={18}
                        opacity={0.28 + 0.14 * Math.sin(t * 10 + idx)}
                        strokeLinecap="round"
                      />
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#ff6b81"
                        strokeWidth={5}
                        strokeLinecap="round"
                      />
                    </g>
                  ))}

                  {/* Character crouched at laser edge (face above 70% caption band) */}
                  <InkCharacter x={540} y={1080} scale={1.15} armLAngle={35} armRAngle={-35} headTilt={-8} t={t} />
                </g>
              )}
            </g>
          )}

          {/* ACT 5: EXTREME CLOSE-UP EYES + LASER REFLECTION + CLIFFHANGER */}
          {isAct5 && (
            <g>
              <rect x={-200} y={-200} width={1480} height={2320} fill="#090d24" />
              {/* Dramatic Face Close-up */}
              <rect x={60} y={560} width={960} height={740} rx={80} fill="#e8b89a" stroke={INK} strokeWidth={14} />
              {/* Shadow half */}
              <path d="M 540 560 L 940 560 Q 1020 560 1020 640 L 1020 1220 Q 1020 1300 940 1300 L 540 1300 Z" fill="#b8846a" opacity={0.45} />
              {/* Intense Eyes */}
              {[-210, 210].map((dx, i) => (
                <g key={i} transform={`translate(${540 + dx}, 900)`}>
                  <ellipse cx={0} cy={0} rx={118} ry={82} fill="#fff" stroke={INK} strokeWidth={12} />
                  <circle cx={0} cy={0} r={48} fill="#1c2436" stroke={INK} strokeWidth={6} />
                  <circle cx={0} cy={0} r={22} fill={INK} />
                  {/* Glowing red laser reflection in eyes */}
                  <line x1={-60} y1={-16} x2={60} y2={18} stroke="#ff2945" strokeWidth={10} opacity={0.9} />
                  <circle cx={-18} cy={-20} r={12} fill="#fff" />
                </g>
              ))}
              {/* Tense Brows */}
              <path d="M 190 770 L 420 825 M 660 825 L 890 770" stroke={INK} strokeWidth={24} strokeLinecap="round" />
              {/* Mini O2 badge pulsing red */}
              <O2Gauge x={870} y={360} scale={0.9} level={o2Level} secLeft={o2Seconds} t={t} />
            </g>
          )}
        </svg>
      </div>

      {/* Subtle Filmic Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 45%, transparent 48%, rgba(8, 10, 18, 0.72) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Odd Inks Curiosity & Beat Banners */}
      <HookBanner text="2 MINUTES LEFT." color="#ffd166" t={t} start={0.0} end={3.5} />
      <HookBanner text="HALF THE AIR GONE." color="#ff6b6b" t={t} start={6.8} end={9.3} />
      <HookBanner text="DOOR DEAD." color="#7df9ff" t={t} start={13.1} end={15.5} />
      <HookBanner text="WORSE." color="#ff384c" t={t} start={19.8} end={22.6} />
      <HookBanner text="WOULD YOU JUMP?" color="#ffd166" t={t} start={26.6} end={28.0} />

      {/* Word-Synced Captions */}
      <Captions chunks={CHUNKS} t={t} accent={VAULT_ACCENT} />
    </AbsoluteFill>
  );
};
