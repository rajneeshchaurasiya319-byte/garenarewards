import type { Word } from "../inkbeat/core/captions";

export const VAULT_FPS = 30;
export const VAULT_DURATION = 840; // 28.0s at 30fps (VO is 27.56s)

/**
 * Word timings calibrated to ElevenLabs_Killian.mp3 silence boundaries:
 * S1: 0.00 - 3.19 | S2: 3.74 - 8.88 | S3: 9.53 - 15.22 | S4: 15.72 - 22.42 | S5: 22.97 - 27.32
 */
export const VAULT_WORDS: Word[] = [
  // Sentence 1 (0.00 - 3.19)
  ["You", 0.05, 0.22],
  ["wake", 0.22, 0.45],
  ["up", 0.45, 0.62],
  ["locked", 0.62, 0.95],
  ["in", 0.95, 1.08],
  ["a", 1.08, 1.15],
  ["bank", 1.15, 1.42],
  ["vault—", 1.42, 1.72],
  ["two", 1.98, 2.22],
  ["minutes", 2.22, 2.55],
  ["of", 2.55, 2.68],
  ["air", 2.68, 2.90],
  ["left.", 2.90, 3.19],

  // Sentence 2 (3.74 - 8.88)
  ["You", 3.74, 3.92],
  ["grab", 3.92, 4.18],
  ["a", 4.18, 4.28],
  ["welding", 4.28, 4.65],
  ["torch", 4.65, 4.95],
  ["to", 4.95, 5.08],
  ["cut", 5.08, 5.30],
  ["the", 5.30, 5.40],
  ["lock.", 5.40, 5.65],
  ["It", 5.75, 5.88],
  ["melts—", 5.88, 6.20],
  ["but", 6.28, 6.48],
  ["the", 6.48, 6.60],
  ["flame", 6.60, 6.92],
  ["burns", 7.20, 7.55],
  ["half", 7.55, 7.90],
  ["your", 7.90, 8.15],
  ["oxygen.", 8.15, 8.88],

  // Sentence 3 (9.53 - 15.22)
  ["You", 9.53, 9.70],
  ["crack", 9.70, 9.98],
  ["a", 9.98, 10.08],
  ["sprinkler", 10.08, 10.50],
  ["pipe", 10.50, 10.78],
  ["to", 10.78, 10.90],
  ["cool", 10.90, 11.12],
  ["the", 11.12, 11.20],
  ["room.", 11.20, 11.42],
  ["It", 11.89, 12.06],
  ["works—", 12.06, 12.50],
  ["but", 12.74, 12.95],
  ["water", 12.95, 13.30],
  ["floods", 13.30, 13.68],
  ["the", 13.68, 13.80],
  ["floor", 13.80, 14.12],
  ["and", 14.12, 14.28],
  ["fries", 14.28, 14.62],
  ["the", 14.62, 14.75],
  ["keypad.", 14.75, 15.22],

  // Sentence 4 (15.72 - 22.42)
  ["You", 15.72, 15.89],
  ["jam", 16.16, 16.42],
  ["a", 16.42, 16.52],
  ["chair", 16.52, 16.75],
  ["under", 16.92, 17.22],
  ["the", 17.22, 17.34],
  ["ceiling", 17.34, 17.75],
  ["vent", 17.75, 18.08],
  ["and", 18.08, 18.25],
  ["climb", 18.25, 18.65],
  ["out—", 18.65, 19.52],
  ["but", 19.77, 19.95],
  ["it", 20.19, 20.34],
  ["drops", 20.34, 20.72],
  ["straight", 20.72, 21.12],
  ["into", 21.12, 21.38],
  ["a", 21.38, 21.48],
  ["laser-grid", 21.48, 21.98],
  ["hallway.", 21.98, 22.42],

  // Sentence 5 (22.97 - 27.32)
  ["Ten", 22.97, 23.28],
  ["seconds", 23.28, 23.72],
  ["of", 23.72, 23.86],
  ["breath", 23.86, 24.18],
  ["left.", 24.18, 24.52],
  ["One", 25.11, 25.42],
  ["laser", 25.42, 25.85],
  ["gap.", 25.85, 26.28],
  ["Would", 26.78, 26.96],
  ["you", 26.96, 27.10],
  ["jump?", 27.10, 27.38],
];

export const VAULT_ACCENT = new Set([
  "locked",
  "two",
  "half",
  "fries",
  "laser-grid",
  "jump",
]);

export type CamBeat = {
  t: number;
  zoom: number;
  x: number;
  y: number;
  roll: number;
  shake?: number;
};

/** ~56 beats/min camera rig: continuous drift + eased punches on every clause */
export const CAM_BEATS: CamBeat[] = [
  // Act 1: Gauge macro -> snap to vault door pounding
  { t: 0.0, zoom: 1.55, x: -180, y: 120, roll: -2.0, shake: 8 },
  { t: 0.9, zoom: 1.05, x: 40, y: 0, roll: 1.2, shake: 6 },
  { t: 1.9, zoom: 1.28, x: -60, y: -40, roll: -1.5, shake: 10 },
  { t: 2.9, zoom: 1.15, x: 20, y: 20, roll: 0.8 },

  // Act 2: Welding torch + sparks -> O2 drop
  { t: 3.7, zoom: 1.12, x: 60, y: 30, roll: -1.2 },
  { t: 4.7, zoom: 1.38, x: -90, y: 60, roll: 1.8, shake: 4 },
  { t: 5.8, zoom: 1.22, x: -40, y: -20, roll: -0.8 },
  { t: 6.9, zoom: 1.48, x: -160, y: 110, roll: 2.2, shake: 7 },
  { t: 8.1, zoom: 1.32, x: -110, y: 80, roll: -1.0 },

  // Act 3: Sprinkler pipe -> flood -> keypad fry
  { t: 9.5, zoom: 1.20, x: 0, y: -140, roll: 1.5, shake: 9 },
  { t: 10.6, zoom: 1.04, x: 20, y: 30, roll: -1.0 },
  { t: 11.9, zoom: 1.16, x: -30, y: 90, roll: 0.9 },
  { t: 12.9, zoom: 1.34, x: 140, y: 50, roll: -2.0, shake: 11 },
  { t: 14.3, zoom: 1.44, x: 180, y: 20, roll: 1.6, shake: 12 },

  // Act 4: Chair + vent climb -> laser hallway reveal
  { t: 15.7, zoom: 1.08, x: -40, y: 60, roll: -1.2 },
  { t: 16.9, zoom: 1.24, x: 0, y: -110, roll: 1.4, shake: 5 },
  { t: 18.2, zoom: 1.36, x: 20, y: -170, roll: -1.8 },
  { t: 19.7, zoom: 1.02, x: 0, y: 0, roll: 0.0, shake: 8 },
  { t: 21.0, zoom: 1.22, x: -30, y: 20, roll: -1.5 },

  // Act 5: Eyes close-up + cliffhanger
  { t: 22.9, zoom: 1.18, x: 0, y: -20, roll: 0.8 },
  { t: 24.5, zoom: 1.36, x: 0, y: -10, roll: -0.6, shake: 4 },
  { t: 25.8, zoom: 1.48, x: 0, y: 0, roll: 0.4 },
  { t: 27.1, zoom: 1.62, x: 0, y: 10, roll: 0.0, shake: 6 },
  { t: 28.0, zoom: 1.66, x: 0, y: 10, roll: 0.0 },
];
