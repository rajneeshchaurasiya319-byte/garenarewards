import React from "react";
import { Composition } from "remotion";
import { Demo, DEMO_MOODS } from "./demo/Demo";
import { DemoCast } from "./demo/DemoCast";
import { DemoMove, MOVE_FRAMES } from "./demo/DemoMove";
import { DEEP_DEMO_FPS, DEEP_DEMO_FRAMES, DeepDemo3D } from "./demo/DeepDemo3D";
import { SUB } from "./inkbeat/core/frame";
import { Test3D } from "./Test3D";
import { VaultShort } from "./vault/VaultShort";
import { VaultShort3D } from "./vault/VaultShort3D";
import { VAULT_DURATION, VAULT_FPS } from "./vault/vaultData";

// DemoHero: a low hero framing with foreground props. Demo: one still. Demo-<mood>: the same frame in each act light. DemoWide: the whole set.
// DemoCast: the three example characters in a row (a landscape family sheet).
// DemoMove: a 3 s beat-rig move (sharp). DemoMoveSub: the same at SUB × fps for motion blur (average with ffmpeg tmix).
export const Root: React.FC = () => (
  <>
    <Composition id="Demo" component={Demo} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ mood: "day", wide: false }} />
    <Composition id="DemoHero" component={Demo} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ mood: "dusk", wide: false, hero: true }} />
    <Composition id="DemoWide" component={Demo} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ mood: "day", wide: true }} />
    {DEMO_MOODS.map((m) => (
      <Composition key={m} id={`Demo-${m}`} component={Demo} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ mood: m, wide: false }} />
    ))}
    <Composition id="DemoCast" component={DemoCast} durationInFrames={30} fps={30} width={1920} height={1080} defaultProps={{ mood: "day" }} />
    <Composition id="DemoMove" component={DemoMove} durationInFrames={MOVE_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="DemoMoveSub" component={DemoMove} durationInFrames={MOVE_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
    <Composition id="Test3D" component={Test3D} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="VaultShort" component={VaultShort} durationInFrames={VAULT_DURATION} fps={VAULT_FPS} width={1080} height={1920} />
    <Composition id="VaultShort3D" component={VaultShort3D} durationInFrames={VAULT_DURATION} fps={VAULT_FPS} width={1080} height={1920} />
    <Composition id="DeepDemo3D" component={DeepDemo3D} durationInFrames={DEEP_DEMO_FRAMES} fps={DEEP_DEMO_FPS} width={1080} height={1920} />
  </>
);
