import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CAST } from "../inkbeat/char/cast";
import { Character3D, headOf } from "../inkbeat/char/Character3D";
import { CastLight } from "../inkbeat/core/castLight";
import { moodOf } from "../inkbeat/core/moods";
import { aim } from "../inkbeat/core/rig";
import { View } from "../inkbeat/core/View";
import type { V3 } from "../inkbeat/types";

export const DEEP_DEMO_FPS = 30;
export const DEEP_DEMO_FRAMES = 600; // 20.0 seconds

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

type Beat = { t: number; pos: V3; look: V3; fov: number };

// Continuous 20-second 3D camera choreography (low-angle -> orbit -> pergola shadow sweep -> night lantern close-up)
const CAM_BEATS: Beat[] = [
  { t: 0.0,  pos: [2.6, 1.35, 5.2],  look: [0.0, 1.05, 0.2],  fov: 44 },
  { t: 4.5,  pos: [-2.4, 1.95, 4.2], look: [0.0, 1.15, -0.4], fov: 46 },
  { t: 9.0,  pos: [-3.2, 1.10, 1.4], look: [0.2, 1.25, -0.8], fov: 42 },
  { t: 13.5, pos: [1.8, 2.45, -2.6], look: [0.0, 1.00, 0.0],  fov: 48 },
  { t: 17.0, pos: [1.35, 1.38, 2.5], look: [0.1, 1.28, -0.2], fov: 38 },
  { t: 20.0, pos: [0.55, 1.48, 2.0], look: [0.0, 1.32, -0.3], fov: 36 },
];

function sampleCam(t: number) {
  let i = 0;
  while (i < CAM_BEATS.length - 2 && CAM_BEATS[i + 1].t <= t) i++;
  const a = CAM_BEATS[i];
  const b = CAM_BEATS[i + 1];
  const u = clamp((t - a.t) / Math.max(0.05, b.t - a.t), 0, 1);
  const e = ease(u);
  const pos: V3 = [
    lerp(a.pos[0], b.pos[0], e) + Math.sin(t * 1.4) * 0.06,
    lerp(a.pos[1], b.pos[1], e) + Math.cos(t * 1.1) * 0.04,
    lerp(a.pos[2], b.pos[2], e),
  ];
  const look: V3 = [
    lerp(a.look[0], b.look[0], e),
    lerp(a.look[1], b.look[1], e),
    lerp(a.look[2], b.look[2], e),
  ];
  return aim(pos, look, lerp(a.fov, b.fov, e), 0.42);
}

// 3D Pergola Overhead Beams (casts crisp slatted 3D shadows across courtyard & characters)
const Pergola: React.FC = () => {
  const pillars: [number, number][] = [
    [-2.8, -2.6], [2.8, -2.6],
    [-2.8, 2.2],  [2.8, 2.2],
  ];
  const slats = Array.from({ length: 8 }, (_, i) => -2.2 + i * 0.65);
  return (
    <group>
      {pillars.map(([px, pz], i) => (
        <mesh key={i} position={[px, 1.75, pz]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 3.5, 0.24]} />
          <meshToonMaterial color="#593722" />
        </mesh>
      ))}
      <mesh position={[-2.8, 3.55, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.22, 5.4]} />
        <meshToonMaterial color="#4a2c1a" />
      </mesh>
      <mesh position={[2.8, 3.55, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.22, 5.4]} />
        <meshToonMaterial color="#4a2c1a" />
      </mesh>
      {slats.map((sz, i) => (
        <mesh key={i} position={[0, 3.72, sz]} castShadow receiveShadow>
          <boxGeometry args={[6.1, 0.14, 0.16]} />
          <meshToonMaterial color="#694129" />
        </mesh>
      ))}
    </group>
  );
};

// 3D Swaying Hanging Lanterns (emissive glow, driven by one constant scene pointLight for fast rendering)
const Lantern: React.FC<{ pos: V3; t: number; phase: number; glow: number }> = ({ pos, t, phase, glow }) => {
  const sway = Math.sin(t * 2.1 + phase) * 0.08;
  return (
    <group position={pos} rotation={[0, 0, sway]}>
      <mesh position={[0, -0.25, 0]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.5, 6]} />
        <meshToonMaterial color="#2a221d" />
      </mesh>
      <mesh position={[0, -0.62, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.11, 0.34, 8]} />
        <meshStandardMaterial
          color="#ffcf75"
          emissive="#ff9a2e"
          emissiveIntensity={glow * 2.6}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
};

// 3D Courtyard Fountain + Archway + Trees
const CourtyardEnv: React.FC<{ t: number; lanternGlow: number }> = ({ t, lanternGlow }) => {
  const waterRipple = 1 + Math.sin(t * 4.0) * 0.015;
  return (
    <group>
      {/* Sandstone Ground + Stone Tiles */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshToonMaterial color="#c7a278" />
      </mesh>
      {Array.from({ length: 4 }, (_, ix) =>
        Array.from({ length: 4 }, (_, iz) => (
          <mesh
            key={`${ix}-${iz}`}
            position={[-2.1 + ix * 1.4, 0.012, -2.1 + iz * 1.4]}
            receiveShadow
          >
            <boxGeometry args={[1.3, 0.025, 1.3]} />
            <meshToonMaterial color={(ix + iz) % 2 === 0 ? "#d4b087" : "#b89065"} />
          </mesh>
        ))
      )}

      {/* Central 3D Stone Fountain */}
      <group position={[0, 0, -1.6]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.05, 1.15, 0.44, 18]} />
          <meshToonMaterial color="#9e8772" />
        </mesh>
        <mesh position={[0, 0.38, 0]} scale={[waterRipple, 1, waterRipple]} receiveShadow>
          <cylinderGeometry args={[0.92, 0.92, 0.06, 18]} />
          <meshToonMaterial color="#3c8dad" />
        </mesh>
        <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.22, 0.72, 10]} />
          <meshToonMaterial color="#8c7561" />
        </mesh>
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.14, 0.16, 14]} />
          <meshToonMaterial color="#9e8772" />
        </mesh>
      </group>

      {/* Back Indian Courtyard Archway */}
      <group position={[0, 0, -4.6]}>
        <mesh position={[-1.8, 1.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.8, 3.2, 0.5]} />
          <meshToonMaterial color="#d4b48c" />
        </mesh>
        <mesh position={[1.8, 1.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.8, 3.2, 0.5]} />
          <meshToonMaterial color="#d4b48c" />
        </mesh>
        <mesh position={[0, 3.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.7, 0.55]} />
          <meshToonMaterial color="#b55d3b" />
        </mesh>
      </group>

      {/* Stylized 3D Trees casting dappled shadows */}
      {[[-4.2, -3.2, 1.1], [4.0, -3.0, 1.2], [-4.5, 2.4, 0.95]].map(([tx, tz, sc], idx) => (
        <group key={idx} position={[tx, 0, tz]} scale={sc}>
          <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.18, 0.28, 2.4, 8]} />
            <meshToonMaterial color="#5c3a24" />
          </mesh>
          <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[1.25, 1]} />
            <meshToonMaterial color="#3c7d3b" />
          </mesh>
          <mesh position={[0.65, 2.35, 0.35]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.85, 1]} />
            <meshToonMaterial color="#4b9446" />
          </mesh>
        </group>
      ))}

      <Pergola />
      <Lantern pos={[-2.2, 3.5, 1.2]} t={t} phase={0.2} glow={lanternGlow} />
      <Lantern pos={[2.2, 3.5, 1.2]} t={t} phase={1.7} glow={lanternGlow} />
      <Lantern pos={[0.0, 3.5, -2.5]} t={t} phase={3.1} glow={lanternGlow} />

      {/* Constant warm practical light (always mounted so shaders never recompile) */}
      <pointLight position={[0, 2.7, 0.2]} color="#ffb347" intensity={lanternGlow * 6.5} distance={10} decay={1.6} />
    </group>
  );
};

export const DeepDemo3D: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / DEEP_DEMO_FPS; // 0..20s

  // Mood progression: Day (0-5.5s) -> Golden (5.5-10.5s) -> Dusk (10.5-15s) -> Night (15-20s)
  const moodName = t < 5.5 ? "day" : t < 10.5 ? "golden" : t < 15.0 ? "dusk" : "night";
  const baseMood = moodOf(moodName);
  const lanternGlow = clamp((t - 7.0) / 5.0, 0.0, 1.0);

  // Sweeping directional sun/moon inside View's single shadow-casting key light (no 2nd shadow map!)
  const sunAngle = lerp(0.35, 2.35, clamp(t / 15.0, 0, 1));
  const mood = {
    ...baseMood,
    lights: {
      ...baseMood.lights,
      key: {
        ...baseMood.lights.key,
        dir: [Math.cos(sunAngle), lerp(0.85, 0.32, clamp(t / 14, 0, 1)), Math.sin(sunAngle)] as V3,
        mapSize: 1024,
      },
    },
  };

  const cam = sampleCam(t);

  // Characters walking & interacting in 3D space
  const walkA = clamp(t / 10, 0, 1);
  const adultPos: V3 = [lerp(-1.4, 0.55, ease(walkA)), 0, lerp(1.8, -0.15, ease(walkA))];
  const kidPos: V3 = [adultPos[0] + 0.72, 0, adultPos[2] + 0.25];
  const isWalking = t < 10.2;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <View
        cam={cam}
        mood={mood}
        t={t}
        style={{ width: 1080, height: 1920 }}
      >
        <CourtyardEnv t={t} lanternGlow={lanternGlow} />

        {/* Full 3D Adult + Kid Characters (zero 2D cutouts) */}
        <Character3D
          {...CAST.adult}
          position={adultPos}
          yaw={isWalking ? 0.55 : -0.25}
          faceCamera={cam.pos}
          t={t}
          pose={isWalking ? { walk: t * 5.2 } : {}}
          face={{ mouth: "smile" }}
        />
        <Character3D
          {...CAST.kid}
          position={kidPos}
          yaw={isWalking ? 0.45 : -0.45}
          faceCamera={cam.pos}
          t={t}
          pose={isWalking ? { walk: t * 6.0 } : {}}
          face={{ mouth: "open" }}
        />

        <CastLight at={headOf(adultPos, CAST.adult.height, CAST.adult.build)} cam={cam.pos} mood={mood} />
        <CastLight at={headOf(kidPos, CAST.kid.height, CAST.kid.build)} cam={cam.pos} mood={mood} />
      </View>
    </AbsoluteFill>
  );
};
