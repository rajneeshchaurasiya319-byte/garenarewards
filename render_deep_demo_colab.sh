#!/usr/bin/env bash
set -e

echo "=== 1. Checking Node & Chromium/GL deps ==="
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null 2>&1
  apt-get update -qq && apt-get install -y -qq nodejs
fi
ALSA_PKG="libasound2"
if apt-cache show libasound2t64 >/dev/null 2>&1; then
  ALSA_PKG="libasound2t64"
fi
apt-get update -qq && apt-get install -y -qq ffmpeg mesa-vulkan-drivers libvulkan1 libgl1 libegl1 libgles2 libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 "$ALSA_PKG" >/dev/null

echo "=== 2. Installing npm packages & bundling DeepDemo3D ==="
npm ci --silent
rm -rf build
npx remotion bundle src/index.ts --out-dir=build

echo "=== 3. Detecting fastest working WebGL renderer (T4 GPU EGL -> ANGLE Vulkan -> Swangle) ==="
GL_MODE="swangle"
CONCURRENCY=1
EXTRA_ARGS='{"args":["--no-sandbox","--disable-gpu-sandbox","--disable-dev-shm-usage"]}'

if npx remotion still build DeepDemo3D /tmp/test_gl.jpg --frame=0 --gl=egl --scale=0.25 --timeout=60000 \
  --chromium-options='{"args":["--no-sandbox","--disable-gpu-sandbox","--disable-dev-shm-usage","--ignore-gpu-blocklist"]}' >/dev/null 2>&1; then
  GL_MODE="egl"
  CONCURRENCY=2
  EXTRA_ARGS='{"args":["--no-sandbox","--disable-gpu-sandbox","--disable-dev-shm-usage","--ignore-gpu-blocklist"]}'
elif npx remotion still build DeepDemo3D /tmp/test_gl.jpg --frame=0 --gl=angle --scale=0.25 --timeout=60000 \
  --chromium-options='{"args":["--no-sandbox","--disable-gpu-sandbox","--disable-dev-shm-usage","--use-gl=angle","--use-angle=vulkan","--enable-features=Vulkan","--ignore-gpu-blocklist"]}' >/dev/null 2>&1; then
  GL_MODE="angle"
  CONCURRENCY=2
  EXTRA_ARGS='{"args":["--no-sandbox","--disable-gpu-sandbox","--disable-dev-shm-usage","--use-gl=angle","--use-angle=vulkan","--enable-features=Vulkan","--ignore-gpu-blocklist"]}'
fi
echo "Using WebGL mode: --gl=$GL_MODE | concurrency=$CONCURRENCY"

echo "=== 4. Rendering 20s DeepDemo3D (600 frames, 1080x1920, crf=16) ==="
mkdir -p out
npx remotion render build DeepDemo3D out/deep_demo_raw.mp4 \
  --gl="$GL_MODE" \
  --chromium-options="$EXTRA_ARGS" \
  --concurrency="$CONCURRENCY" \
  --codec=h264 \
  --crf=16 \
  --pixel-format=yuv420p \
  --muted \
  --timeout=240000

echo "=== 5. Applying faststart MP4 atom ==="
ffmpeg -y -i out/deep_demo_raw.mp4 -c:v copy -movflags +faststart out/deep_demo_3d.mp4
rm -f out/deep_demo_raw.mp4

echo "=== DONE! out/deep_demo_3d.mp4 is ready ==="
