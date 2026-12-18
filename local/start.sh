#!/bin/bash
set -eu
umask 077
cd "$(dirname "$0")/.."
for tool in node npm curl; do
  command -v "$tool" >/dev/null || { echo "Missing $tool. Install Node 24, npm and curl." >&2; exit 1; }
done
node -e 'if(+process.versions.node.split(".")[0]<24){console.error("Install Node 24 or newer.");process.exit(1)}'
unset OPENROUTER_API_KEY COUNCIL_FILE ACCESS_TOKEN SECURE_COOKIE NODE_USE_ENV_PROXY
export FM_OFFLINE=1 NODE_ENV=development HOST=127.0.0.1 PORT=8787
export GGUF_PATH="${GGUF_PATH:-local/model.gguf}"
verify() {
 node -e 'const crypto=require("node:crypto"),h=crypto.createHash("sha256");require("node:fs").createReadStream(process.argv[1]).on("data",chunk=>h.update(chunk)).on("end",()=>{if(h.digest("hex")!=="74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db"){console.error("Model checksum failed. Check the model path and download.");process.exit(1)}})' "$1"
}
if [ ! -f "$GGUF_PATH" ]; then
 echo "Downloading Qwen 0.5B (about 469 MiB) from Hugging Face."
 curl --proto '=https' --proto-redir '=https' -fL --retry 2 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf' -o "$GGUF_PATH.part"
 verify "$GGUF_PATH.part"
 mv "$GGUF_PATH.part" "$GGUF_PATH"
else
 verify "$GGUF_PATH"
fi
if [ ! -d local/node_modules/node-llama-cpp ]; then npm ci --prefix local --ignore-scripts --no-audit --no-fund; fi
node local/engine.mjs &
engine=$!
cleanup() {
 kill "$engine" 2>/dev/null || true
 if [ -n "${web:-}" ]; then kill "$web" 2>/dev/null || true; fi
}
trap cleanup EXIT
trap 'exit 130' INT TERM
ready=0
for i in {1..60}; do
 kill -0 "$engine"
 if curl --noproxy '*' -fs --max-time 1 http://127.0.0.1:8791/health >/dev/null; then ready=1; break; fi
 sleep 1
done
if [ "$ready" != 1 ]; then echo 'Model did not load within 60 seconds.' >&2; exit 1; fi
kill -0 "$engine"
node server.mjs &
web=$!
while kill -0 "$engine" && kill -0 "$web"; do sleep 1; done
echo 'One of the local services stopped. Restart FreeMind.' >&2
exit 1
