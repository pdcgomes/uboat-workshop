# builds water.c into <folder>/waterwasm.js (bytes as base64, no file to fetch). bash wasm10/build.sh src_trial10
cd "$(dirname "$0")"; clang --target=wasm32 -O3 -ffast-math -msimd128 -mbulk-memory -nostdlib -Wl,--no-entry -Wl,--import-memory -Wl,--strip-all -Wl,-z,stack-size=8192 -o water.wasm water.c && node -e "
const b=require('fs').readFileSync('water.wasm'); require('fs').writeFileSync('../'+process.argv[1]+'/waterwasm.js','// made by wasm10/build.sh from wasm10/water.c\nexport const WATER = \"'+b.toString('base64')+'\";\n'); console.log(b.length,'bytes')" "$1"
