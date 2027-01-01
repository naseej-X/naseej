#!/bin/sh
# Downloads the speech model the program carries (not kept in git: about 680 MB).
set -e
cd "$(dirname "$0")/speech-model"
N=sherpa-onnx-nemotron-3.5-asr-streaming-0.6b-1120ms-int8-2026-06-11
if ! [ -f encoder.int8.onnx ]; then curl -fSL "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/$N.tar.bz2" | tar xj --strip-components=1 "$N/encoder.int8.onnx" "$N/decoder.int8.onnx" "$N/joiner.int8.onnx" "$N/tokens.txt"; fi
sha256sum -c <<'SUMS'
19f9c98fc6d0a2c33a65a43b36fdb2e914c26c0aa9764be3aebc502a1e982fb0  decoder.int8.onnx
2fff2166acaa535bd969fb223c1f0783d71029f143cb298bc54c2afe85abf772  encoder.int8.onnx
4101c7c679a0bc30483794b27a059e34e79232aa2068d78d51231a22c8b0d7ce  joiner.int8.onnx
729cc103155bafa785f9cd45746cd41cabe97eab7182fc04d594129587958f8a  tokens.txt
SUMS
