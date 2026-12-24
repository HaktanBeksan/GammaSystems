#!/usr/bin/env bash
DIR="$(cd "$(dirname "$0")" && pwd)"
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$DIR/index.html" >/dev/null 2>&1 &
else
  echo "Tarayıcıda açın: file://$DIR/index.html"
fi
