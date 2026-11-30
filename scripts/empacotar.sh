#!/usr/bin/env bash
set -euo pipefail
version=${1:?Informe a versao}
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo 'Versão inválida' >&2; exit 1; }
source_sha=$(git rev-parse HEAD)
mkdir -p dist/pacote
git archive --format=tar "$source_sha" | tar -xf - -C dist/pacote
printf '%s\n' "$version" > dist/pacote/VERSAO
printf '%s\n' "$source_sha" > dist/pacote/COMMIT
(cd dist/pacote && zip -qr "../musicvibe-v$version.zip" .)
(cd dist && sha256sum "musicvibe-v$version.zip" > SHA256SUMS)
test -f dist/pacote/src/server.js
test -f dist/pacote/package-lock.json
