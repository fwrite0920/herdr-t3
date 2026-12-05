#!/bin/sh
# After editing this repo: copy t3-inbox, t3-actions and the Review extra to their standalone repos, then update the local Herdr App (update.sh).
# Real copies, not symlinks: Herdr App doesn't load a mod's own SVGs through a symlink.
set -eu
src=$(cd "$(dirname "$0")/.." && pwd)
inbox=${HERDR_T3_INBOX:-$src/../herdr-t3-inbox}
actions=${HERDR_T3_ACTIONS:-$src/../herdr-t3-actions}
review=${HERDR_PULLS_REVIEW:-$src/../herdr-pulls-review}
gen="--exclude gpui-kit.d.ts --exclude jsconfig.json"

# shared/ holds one source for what several mods use; a mod can't import outside its folder, so each gets a copy.
share() { f=$1; shift; for d; do cp "$src/shared/$f.js" "$src/$d/"; done; }
share name mods/t3-inbox mods/t3-agents mods/t3-tabs mods/t3-pane mods/t3-picker
share program mods/t3-inbox mods/t3-agents mods/t3-tabs mods/t3-pane mods/t3-picker
share tree mods/t3-inbox mods/t3-agents mods/t3-tabs mods/t3-pane mods/t3-picker mods/t3-menu mods/t3-spaces
share project mods/t3-inbox mods/t3-agents mods/t3-pane mods/t3-picker mods/t3-spaces mods/t3-new-menu mods/t3-tabs mods/t3-menu
share workspace mods/t3-inbox mods/t3-agents mods/t3-pane mods/t3-picker mods/t3-spaces mods/t3-new-menu mods/t3-tabs mods/t3-menu mods/t3-files mods/t3-links mods/t3-chrome mods/t3-changes mods/t3-sessions mods/t3-tools extras/mods/review
share tip mods/t3-inbox mods/t3-agents mods/t3-tabs mods/t3-pane mods/t3-chrome mods/t3-spaces mods/t3-actions mods/t3-home mods/t3-new-menu extras/mods/pulls-review extras/mods/review
share details mods/t3-inbox mods/t3-agents mods/t3-pane mods/t3-tabs extras/mods/pulls-review
share motion mods/t3-inbox mods/t3-agents mods/t3-spaces
share focus mods/t3-inbox mods/t3-agents mods/t3-tabs mods/t3-pane mods/t3-chrome mods/t3-spaces mods/t3-actions mods/t3-home mods/t3-new-menu mods/t3-picker extras/mods/pulls-review extras/mods/asciicn-wallpaper
share list mods/t3-chrome mods/t3-inbox mods/t3-agents mods/t3-pane mods/t3-actions mods/t3-menu mods/t3-new-menu mods/t3-picker mods/t3-files extras/mods/pulls-review extras/mods/review
share zoom mods/t3-inbox mods/t3-agents mods/t3-tabs mods/t3-picker
share sidebar mods/t3-chrome mods/t3-home mods/t3-tabs mods/t3-spaces mods/t3-agents mods/t3-inbox mods/t3-pane mods/t3-menu
share layout-settings mods/t3-chrome mods/t3-tabs mods/t3-inbox
share snooze-presets mods/t3-inbox mods/t3-menu
share store mods/t3-inbox mods/t3-agents mods/t3-tabs mods/t3-pane mods/t3-chrome mods/t3-spaces mods/t3-actions mods/t3-home mods/t3-new-menu mods/t3-picker mods/t3-menu mods/t3-files mods/t3-changes mods/t3-links extras/mods/pulls-review extras/mods/review extras/mods/asciicn-wallpaper
share labels mods/t3-inbox mods/t3-agents mods/t3-tabs mods/t3-menu
share pins mods/t3-inbox mods/t3-agents mods/t3-tabs mods/t3-menu
share menu mods/t3-inbox mods/t3-agents mods/t3-spaces mods/t3-tabs mods/t3-pane
share panel mods/t3-chrome mods/t3-tabs mods/t3-files extras/mods/pulls-review extras/mods/review
share submenu mods/t3-menu extras/mods/review
share review-git extras/mods/pulls-review extras/mods/review
share file-icons mods/t3-files extras/mods/review
share file-icons-data mods/t3-files extras/mods/review
share file-tree mods/t3-files extras/mods/review
share nav-column mods/t3-files extras/mods/review
share file-menu mods/t3-files extras/mods/review
share panel-states mods/t3-files extras/mods/review
share button mods/t3-actions mods/t3-agents mods/t3-spaces mods/t3-inbox mods/t3-tabs mods/t3-pane mods/t3-chrome mods/t3-files extras/mods/pulls-review extras/mods/review extras/mods/asciicn-wallpaper
# file-icons.js's SVGs (scripts/vendor.sh makes dark cat/ and light cat-light/): each mod draws only its own.
for d in mods/t3-files extras/mods/review; do
  rsync -a --delete "$src/shared/icons/cat/" "$src/$d/icons/cat/"
  rsync -a --delete "$src/shared/icons/cat-light/" "$src/$d/icons/cat-light/"
done

# mod.json stays per repo: here the layout places it ("none"), alone it docks left.
[ ! -d "$inbox" ] || rsync -a --delete $gen --exclude mod.json "$src/mods/t3-inbox/" "$inbox/mods/t3-inbox/"
[ ! -d "$actions" ] || rsync -a --delete $gen "$src/mods/t3-actions/" "$actions/mods/t3-actions/"
# Their jsconfig.json (each person's own, never copied) includes these, and no mod folder ships them.
for r in "$inbox" "$actions" "$review"; do [ ! -d "$r" ] || { mkdir -p "$r/types"; cp "$src"/types/*.d.ts "$r/types/"; }; done
# The Review extra (pulls-review and review): config.json is the person's own, so it is never shipped or deleted.
if [ -d "$review" ]; then
  for m in pulls-review review; do rsync -a --delete $gen --exclude config.json "$src/extras/mods/$m/" "$review/mods/$m/"; done
fi
"$src/scripts/update.sh"
