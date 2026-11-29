#!/usr/bin/env bash
set -e

echo "=== 1. Checking Node & Chromium deps ==="
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null 2>&1
  apt-get update -qq && apt-get install -y -qq nodejs
fi
apt-get update -qq && apt-get install -y -qq ffmpeg libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2t64 >/dev/null

echo "=== 2. Installing npm packages & bundling ==="
npm ci --silent
rm -rf build
npx remotion bundle src/index.ts --out-dir=build

echo "=== 3. Detecting fastest working WebGL renderer ==="
GL_MODE="swangle"
for mode in angle egl swangle; do
  if npx remotion still build VaultShort3D /tmp/test_gl.jpg --frame=0 --gl="$mode" --scale=0.25 --timeout=60000 >/dev/null 2>&1; then
    GL_MODE="$mode"
    break
  fi
done
echo "Using WebGL mode: --gl=$GL_MODE"

echo "=== 4. Rendering 840 frames (1080x1920, crf=16) ==="
mkdir -p out
npx remotion render build VaultShort3D out/picture.mp4 \
  --gl="$GL_MODE" \
  --concurrency=2 \
  --codec=h264 \
  --crf=16 \
  --pixel-format=yuv420p \
  --muted \
  --timeout=240000

echo "=== 5. Muxing audio (-14 LUFS) ==="
ffmpeg -y -i out/picture.mp4 -i public/vo/mix.m4a \
  -c:v copy -c:a copy -movflags +faststart \
  out/vault_short_3d.mp4

echo "=== DONE! out/vault_short_3d.mp4 is ready ==="
