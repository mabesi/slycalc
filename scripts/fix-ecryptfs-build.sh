#!/usr/bin/env bash
# eCryptfs (home criptografado) limita nomes de arquivo a 143 bytes.
# O D8 gera nomes maiores que isso ao dexar bibliotecas e falha com
# "Nome de arquivo muito longo". Este script troca cada diretório
# `android/build` dos módulos por um symlink para /tmp, que está em
# um filesystem sem esse limite. O caminho continua terminando em
# `/android/build`, então o autolinking do Expo segue funcionando.
#
# Rode depois de `npx expo prebuild` e antes de buildar.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BASE="/tmp/slycalc-build"

rm -rf "$BASE"
mkdir -p "$BASE"

python3 - "$ROOT" "$BASE" <<'PY'
import glob, os, shutil, sys

root, base = sys.argv[1], sys.argv[2]
dirs = set(glob.glob(os.path.join(root, 'node_modules/*/android')))
dirs |= set(glob.glob(os.path.join(root, 'node_modules/*/*/android')))
dirs.add(os.path.join(root, 'android', 'app'))

count = 0
for android_dir in sorted(dirs):
    if not os.path.isdir(android_dir):
        continue
    build = os.path.join(android_dir, 'build')
    key = os.path.relpath(android_dir, root).replace(os.sep, '_').replace('@', 'at_')
    target = os.path.join(base, key)
    if os.path.islink(build):
        os.unlink(build)
    elif os.path.isdir(build):
        shutil.rmtree(build)
    os.makedirs(target, exist_ok=True)
    os.symlink(target, build)
    count += 1

print(f'{count} diretórios de build redirecionados para {base}')
PY
