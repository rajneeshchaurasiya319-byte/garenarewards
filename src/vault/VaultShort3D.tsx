import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CAST } from "../inkbeat/char/cast";
import { Character3D, headOf } from "../inkbeat/char/Character3D";
import { Captions, makeChunks } from "../inkbeat/core/captions";
import { CastLight } from "../inkbeat/core/castLight";
import { useFonts } from "../inkbeat/core/frame";
import { moodOf } from "../inkbeat/core/moods";
import { aim } from "../inkbeat/core/rig";
import { View } from "../inkbeat/core/View";
import type { V3 } from "../inkbeat/types";
import { VAULT_ACCENT, VAULT_DURATION, VAULT_FPS, VAULT_WORDS } from "./vaultData";

const CHUNKS = makeChunks(VAULT_WORDS, VAULT_DURATION / VAULT_FPS);
const ADULT = CAST.adult;
const H = ADULT.height;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

type Beat3D = {
  t: number;
  pos: V3;
  look: V3;
  fov: number;
  roll: number;
};

const BEATS_3D: Beat3D[] = [
  // Act 1: Macro O2 gauge -> orbit to character pounding 3D vault door
  { t: 0.0, pos: [-1.15, 1.55, -0.5], look: [-1.5, 1.5, -1.85], fov: 42, roll: -3 },
  { t: 1.0, pos: [1.35, 1.35, 1.85], look: [0.0, 1.25, -1.6], fov: 48, roll: 2 },
  { t: 2.2, pos: [-0.95, 1.05, 1.55], look: [0.1, 1.2, -1.6], fov: 45, roll: -2 },
  // Act 2: Welding torch sparks + O2 drop
  { t: 3.7, pos: [1.1, 1.3, 1.4], look: [0.15, 1.15, -1.4], fov: 46, roll: 1.5 },
  { t: 5.5, pos: [0.7, 1.2, 0.7], look: [0.2, 1.1, -1.7], fov: 40, roll: -1.5 },
  { t: 7.1, pos: [-0.85, 1.55, 0.25], look: [-1.5, 1.5, -1.85], fov: 42, roll: 2.5 },
  // Act 3: Sprinkler pipe -> rising 3D flood water -> keypad fry
  { t: 9.5, pos: [0.4, 2.5, 1.8], look: [0.0, 2.2, -0.8], fov: 50, roll: -2 },
  { t: 11.4, pos: [-1.2, 0.9, 1.9], look: [0.0, 0.7, -1.2], fov: 48, roll: 1.5 },
  { t: 13.2, pos: [0.85, 1.1, 0.9], look: [1.35, 1.25, -1.8], fov: 40, roll: -2.5 },
  // Act 4: Climbing chair into vent -> 3D laser-grid corridor reveal
  { t: 15.7, pos: [1.4, 1.4, 2.0], look: [0.0, 1.6, -0.4], fov: 50, roll: 1 },
  { t: 17.5, pos: [-0.8, 2.1, 1.5], look: [0.0, 2.3, -0.2], fov: 46, roll: -2 },
  { t: 19.7, pos: [0.0, 1.5, 7.8], look: [0.0, 1.25, 14.5], fov: 52, roll: 0 },
  { t: 21.5, pos: [0.55, 1.35, 9.2], look: [0.0, 1.2, 15.0], fov: 48, roll: -2 },
  // Act 5: Dramatic close-up push-in
  { t: 23.0, pos: [0.45, 1.52, 10.6], look: [0.0, 1.48, 11.6], fov: 42, roll: 1.2 },
  { t: 25.5, pos: [-0.25, 1.50, 10.9], look: [0.0, 1.50, 11.6], fov: 38, roll: -0.8 },
  { t: 28.0, pos: [0.0, 1.52, 11.15], look: [0.0, 1.52, 11.6], fov: 35, roll: 0 },
];

function sampleCam3D(t: number) {
  let i = 0;
  while (i < BEATS_3D.length - 2 && BEATS_3D[i + 1].t <= t) i++;
  const a = BEATS_3D[i];
  const b = BEATS_3D[i + 1];
  const u = clamp((t - a.t) / Math.max(0.05, b.t - a.t), 0, 1);
  const e = ease(u);
  const lerp = (x: number, y: number) => x + (y - x) * e;
  const pos: V3 = [
    lerp(a.pos[0], b.pos[0]) + Math.sin(t * 2.2) * 0.03,
    lerp(a.pos[1], b.pos[1]) + Math.cos(t * 1.9) * 0.02,
    lerp(a.pos[2], b.pos[2]),
  ];
  const look: V3 = [lerp(a.look[0], b.look[0]), lerp(a.look[1], b.look[1]), lerp(a.look[2], b.look[2])];
  return { ...aim(pos, look, lerp(a.fov, b.fov), 0.38), roll: lerp(a.roll, b.roll) };
}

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

export const VaultShort3D: React.FC = () => {
  const ready = useFonts();
  const f = useCurrentFrame();
  if (!ready) return <AbsoluteFill style={{ background: "#141923" }} />;

  const t = f / VAULT_FPS;
  const isAct1 = t < 3.74;
  const isAct2 = t >= 3.74 && t < 9.53;
  const isAct3 = t >= 9.53 && t < 15.72;
  const isAct4 = t >= 15.72 && t < 22.97;
  const isAct5 = t >= 22.97;
  const inCorridor = t >= 19.7;

  const moodName = isAct4 || isAct5 ? "night" : isAct2 ? "lamp" : "cold";
  const m = moodOf(moodName);
  const cam = sampleCam3D(t);

  // Character position & acting per act
  const heroPos: V3 = inCorridor
    ? [0, 0, 11.6]
    : isAct4
      ? [0, 0.55 + clamp((t - 17.2) / 2.2, 0, 1) * 1.1, -0.3]
      : [-0.1, 0, -0.8];
  const heroYaw = inCorridor ? Math.PI : Math.PI;
  const head = headOf(heroPos, H, ADULT.build);

  const pose = isAct1
    ? { armL: [-40 + Math.sin(t * 16) * 20, 20] as [number, number], armR: [-45 + Math.cos(t * 16) * 20, -20] as [number, number], armRFwd: 55, headTilt: -6 }
    : isAct2
      ? { armL: [15, 10] as [number, number], armR: [55, 70] as [number, number], armRFwd: 45, headTilt: 4 }
      : isAct3
        ? { armL: [-20, 15] as [number, number], armR: [75, 85] as [number, number], armRFwd: 20, headTilt: -10 }
        : isAct4 && !inCorridor
          ? { armL: [110, 120] as [number, number], armR: [110, 120] as [number, number], armRFwd: 25, headTilt: -12 }
          : { armL: [25, 15] as [number, number], armR: [-25, -15] as [number, number], armRFwd: 15, headTilt: -5 };

  // Flood water level in Act 3
  const waterY = isAct3 ? 0.05 + clamp((t - 10.2) / 4.2, 0, 1) * 0.72 : -2;

  // Sparks in Act 2
  const sparks = isAct2
    ? Array.from({ length: 14 }, (_, i) => {
        const phase = (t * 3.5 + i * 0.21) % 1;
        const ang = (i / 14) * Math.PI * 2;
        return {
          p: [0.15 + Math.cos(ang) * phase * 0.9, 1.15 + Math.sin(ang) * phase * 0.7 - phase * phase * 0.5, -1.65 + phase * 0.6] as V3,
          s: 0.035 * (1 - phase * 0.6),
        };
      })
    : [];

  return (
    <AbsoluteFill style={{ background: "#0d1220" }}>
      <View mood={m} cam={cam} t={t} focus={head} blur={isAct5 ? 2.2 : 1.2} sky={false} post>
        {/* === 3D BANK VAULT ROOM (z around -2..3) === */}
        <group>
          {/* Steel Floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[8, 8]} />
            <meshToonMaterial color="#252e3b" />
          </mesh>
          {/* Back & Side Steel Walls */}
          <mesh position={[0, 2, -2]} receiveShadow>
            <boxGeometry args={[7, 4.2, 0.2]} />
            <meshToonMaterial color="#2e394a" />
          </mesh>
          <mesh position={[-2.6, 2, 0.5]} receiveShadow>
            <boxGeometry args={[0.2, 4.2, 6]} />
            <meshToonMaterial color="#273140" />
          </mesh>
          <mesh position={[2.6, 2, 0.5]} receiveShadow>
            <boxGeometry args={[0.2, 4.2, 6]} />
            <meshToonMaterial color="#273140" />
          </mesh>
          {/* Ceiling + Open Vent Shaft */}
          <mesh position={[0, 3.3, 0.5]}>
            <boxGeometry args={[6, 0.2, 6]} />
            <meshToonMaterial color="#1b222c" />
          </mesh>
          <mesh position={[0, 3.22, -0.3]}>
            <boxGeometry args={[0.85, 0.15, 0.85]} />
            <meshToonMaterial color="#090c14" />
          </mesh>

          {/* Massive Circular 3D Vault Door */}
          <group position={[0.15, 1.35, -1.85]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[1.15, 1.15, 0.22, 32]} />
              <meshToonMaterial color="#506075" />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.12]}>
              <cylinderGeometry args={[0.35, 0.35, 0.12, 24]} />
              <meshToonMaterial color="#8a99ad" />
            </mesh>
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k} rotation={[0, 0, (k * Math.PI) / 4]} position={[0, 0, 0.14]}>
                <boxGeometry args={[1.9, 0.08, 0.06]} />
                <meshToonMaterial color="#2b3442" />
              </mesh>
            ))}
          </group>

          {/* 3D O2 Gauge on Left */}
          <group position={[-1.5, 1.5, -1.82]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.32, 0.32, 0.08, 24]} />
              <meshToonMaterial color="#2b3442" />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.045]}>
              <cylinderGeometry args={[0.26, 0.26, 0.02, 24]} />
              <meshToonMaterial color="#edf2f7" />
            </mesh>
            <mesh position={[0, -0.1, 0.06]}>
              <boxGeometry args={[0.24, 0.09, 0.02]} />
              <meshBasicMaterial color="#ff3b4e" />
            </mesh>
          </group>

          {/* 3D Wall Keypad on Right */}
          <group position={[1.45, 1.25, -1.82]}>
            <mesh castShadow>
              <boxGeometry args={[0.28, 0.42, 0.08]} />
              <meshToonMaterial color="#2b3442" />
            </mesh>
            <mesh position={[0, 0.1, 0.045]}>
              <boxGeometry args={[0.18, 0.1, 0.02]} />
              <meshBasicMaterial color={isAct3 && t > 13.4 ? "#1a1016" : "#ff3b4e"} />
            </mesh>
          </group>

          {/* Overhead 3D Sprinkler Pipe */}
          <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 2.75, -0.8]}>
            <cylinderGeometry args={[0.08, 0.08, 5.2, 16]} />
            <meshToonMaterial color="#6b7a8c" />
          </mesh>

          {/* Steel Chair in Act 4 */}
          {isAct4 && !inCorridor ? (
            <group position={[0, 0, -0.3]}>
              <mesh position={[0, 0.52, 0]} castShadow>
                <boxGeometry args={[0.52, 0.06, 0.52]} />
                <meshToonMaterial color="#6b7a8c" />
              </mesh>
              {[
                [-0.2, -0.2],
                [0.2, -0.2],
                [-0.2, 0.2],
                [0.2, 0.2],
              ].map(([lx, lz], idx) => (
                <mesh key={idx} position={[lx, 0.26, lz]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.52, 8]} />
                  <meshToonMaterial color="#3b4554" />
                </mesh>
              ))}
            </group>
          ) : null}

          {/* Act 2: Torch glow & 3D Sparks */}
          {isAct2 ? (
            <>
              <pointLight position={[0.2, 1.2, -1.3]} color="#ff9933" intensity={8} distance={5} />
              {sparks.map((s, idx) => (
                <mesh key={idx} position={s.p}>
                  <sphereGeometry args={[s.s, 6, 6]} />
                  <meshBasicMaterial color="#ffe270" />
                </mesh>
              ))}
            </>
          ) : null}

          {/* Act 3: Rising 3D Flood Water + Pipe Jet */}
          {isAct3 ? (
            <>
              <mesh position={[0, 1.6, -0.8]}>
                <cylinderGeometry args={[0.05, 0.08, 2.3, 12]} />
                <meshBasicMaterial color="#70ebff" />
              </mesh>
              <mesh position={[0, waterY / 2, 0]}>
                <boxGeometry args={[5.2, Math.max(0.05, waterY), 5.2]} />
                <meshToonMaterial color="#1ea8c9" transparent opacity={0.78} />
              </mesh>
            </>
          ) : null}
        </group>

        {/* === 3D LASER-GRID CORRIDOR (z around 8..18) === */}
        <group position={[0, 0, 13]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[3.4, 12]} />
            <meshToonMaterial color="#10183d" />
          </mesh>
          <mesh position={[-1.7, 1.6, 0]}>
            <boxGeometry args={[0.2, 3.4, 12]} />
            <meshToonMaterial color="#162152" />
          </mesh>
          <mesh position={[1.7, 1.6, 0]}>
            <boxGeometry args={[0.2, 3.4, 12]} />
            <meshToonMaterial color="#162152" />
          </mesh>
          <mesh position={[0, 3.2, 0]}>
            <boxGeometry args={[3.6, 0.2, 12]} />
            <meshToonMaterial color="#0b112b" />
          </mesh>
          {/* Glowing 3D Red Laser Beams */}
          {[
            { p: [0, 1.1, 0.5] as V3, r: [0, 0, 0.35] as V3 },
            { p: [0, 1.5, 1.2] as V3, r: [0, 0, -0.4] as V3 },
            { p: [0, 0.7, 2.0] as V3, r: [0, 0, 0.18] as V3 },
            { p: [0, 1.9, 2.6] as V3, r: [0, 0, -0.25] as V3 },
            { p: [0, 1.2, 3.3] as V3, r: [0, 0, 0.45] as V3 },
          ].map((beam, idx) => (
            <mesh key={idx} position={beam.p} rotation={[beam.r[0], beam.r[1], Math.PI / 2 + beam.r[2]]}>
              <cylinderGeometry args={[0.025, 0.025, 3.5, 8]} />
              <meshBasicMaterial color="#ff2a4b" />
            </mesh>
          ))}
          <pointLight position={[0, 1.5, 1.5]} color="#ff2244" intensity={6} distance={8} />
        </group>

        {/* === 3D CHARACTER === */}
        <Character3D
          {...ADULT}
          position={heroPos}
          yaw={heroYaw}
          t={t}
          face={{ eyes: "wide", mouth: "open", brows: "worried", look: 0 }}
          pose={pose}
          faceCamera={cam.pos}
        />
        <CastLight at={head} cam={cam.pos} mood={m} />
      </View>

      {/* Odd Inks Curiosity & Beat Banners */}
      <HookBanner text="2 MINUTES LEFT." color="#ffd166" t={t} start={0.0} end={3.5} />
      <HookBanner text="HALF THE AIR GONE." color="#ff6b6b" t={t} start={6.8} end={9.3} />
      <HookBanner text="DOOR DEAD." color="#7df9ff" t={t} start={13.1} end={15.5} />
      <HookBanner text="WORSE." color="#ff384c" t={t} start={19.8} end={22.6} />
      <HookBanner text="WOULD YOU JUMP?" color="#ffd166" t={t} start={26.6} end={28.0} />

      <Captions chunks={CHUNKS} t={t} accent={VAULT_ACCENT} />
    </AbsoluteFill>
  );
};
