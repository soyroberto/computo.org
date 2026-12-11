#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-2.0-or-later
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p ../docs/evidence
if ! command -v emcc >/dev/null; then
  echo 'Instale Emscripten 7.0.5 y ejecute source /ruta/emsdk/emsdk_env.sh' >&2
  exit 1
fi
${CC:-gcc} -O2 '-DNVER="computo-rope-converter"' agc-source/Tools/oct2bin.c agc-source/Tools/utils.c -o /tmp/computo-oct2bin
(cd agc && /tmp/computo-oct2bin --verbose < ../agc-source/Luminary099/Luminary099.binsource) > ../docs/evidence/rope-build.log 2>&1
mv agc/oct2bin.bin agc/Luminary099.bin
rm -f agc/oct2bin.proof
emcc --version > ../docs/evidence/compiler.txt
# CPU upstream sin modificar; bridge implementa canales y superbank.
emcc -O3 -Iagc-source/yaAGC agc-source/bridge.c agc-source/yaAGC/agc_engine.c agc-source/yaAGC/agc_engine_init.c \
  -sMODULARIZE=1 -sEXPORT_ES6=1 -sEXPORT_NAME=createVirtualAGCModule \
  -sENVIRONMENT=web,node -sALLOW_MEMORY_GROWTH=1 -sINITIAL_MEMORY=16777216 \
  -sFILESYSTEM=1 -sEXPORTED_RUNTIME_METHODS='["FS","cwrap"]' \
  -sEXPORTED_FUNCTIONS='["_bridge_init","_bridge_cycles","_bridge_cycle_count","_bridge_event_pending","_bridge_event_channel","_bridge_event_value","_bridge_event_cycle","_bridge_event_pop","_bridge_dropped","_bridge_write_channel","_bridge_read_channel","_bridge_pro","_bridge_read_memory","_bridge_read_fixed","_bridge_latch","_bridge_flags","_bridge_counter_increment","_bridge_radar_data","_bridge_radar_requests"]' \
  -o agc/virtual-agc.js 2> ../docs/evidence/compile.log
(cd agc && sha256sum Luminary099.bin virtual-agc.js virtual-agc.wasm adapter.js LICENSE) > ../docs/evidence/SHA256SUMS
printf 'Build terminado; pruebe: npm test (desde la raíz del laboratorio)\n'
