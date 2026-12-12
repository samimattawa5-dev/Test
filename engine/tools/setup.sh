#!/usr/bin/env bash
# تجهيز البيئة: مكتبات بايثون، نموذج Kokoro المجاني، مكتبات Remotion، ونماذج التشريح.
set -euo pipefail
cd "$(dirname "$0")/.."
pip install -q trimesh fast-simplification scipy kokoro-onnx soundfile pillow numpy
mkdir -p assets/tts
[ -f assets/tts/kokoro-v1.0.onnx ] || curl -sSLfo assets/tts/kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
[ -f assets/tts/voices-v1.0.bin ] || curl -sSLfo assets/tts/voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
(cd studio && npm ci)
# 3D models are committed in assets/models and studio/public/models.
# To rebuild them from BodyParts3D STL files:
#   git clone --filter=blob:none --no-checkout --depth 1 https://github.com/Kevin-Mattheus-Moerman/BodyParts3D bp3d
#   (cd bp3d && git checkout HEAD -- assets/BodyParts3D_data/stl/FMA7274.stl ...)
#   python3 tools/build_models.py bp3d/assets/BodyParts3D_data/stl assets/models && python3 tools/centerlines.py assets/models
echo "جاهز"
