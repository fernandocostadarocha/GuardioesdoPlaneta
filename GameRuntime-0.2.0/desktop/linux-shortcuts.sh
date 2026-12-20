#!/bin/sh
set -eu

entry=
for candidate in /usr/share/applications/guardioes-do-planeta.desktop /usr/share/applications/*guardioes*.desktop; do
  if [ -f "$candidate" ]; then
    entry=$candidate
    break
  fi
done
if [ -z "$entry" ]; then
  echo "O atalho do jogo não foi encontrado. Instale o pacote do jogo primeiro." >&2
  exit 1
fi

menu="$HOME/.local/share/applications"
mkdir -p "$menu"
cp -n "$entry" "$menu/$(basename "$entry")"
desktop="$HOME/Desktop"
if command -v xdg-user-dir >/dev/null 2>&1; then
  candidate=$(xdg-user-dir DESKTOP)
  if [ -n "$candidate" ] && [ "$candidate" != "$HOME" ]; then desktop=$candidate; fi
fi
mkdir -p "$desktop"
cp -n "$entry" "$desktop/$(basename "$entry")"
chmod u+x "$desktop/$(basename "$entry")"
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$menu" || true
fi
echo "Atalhos disponíveis na área de trabalho e no menu de aplicativos."
