#!/usr/bin/env bash
set -euo pipefail

release_id=${1:?release ID is required}
if [[ ! $release_id =~ ^[0-9a-f]{40}-[0-9]+-[0-9]+$ ]]; then
  echo 'Invalid release ID' >&2
  exit 1
fi

root=${DEPLOY_ROOT:-/var/www/coupled}
release="$root/releases/$release_id"
current="$root/current"
temporary_link="$root/.current-$release_id"
target="releases/$release_id"

test -s "$release/index.html"
if [ -e "$current" ] && [ ! -L "$current" ]; then
  echo "$current must be a symlink" >&2
  exit 1
fi

previous=$(readlink "$current" 2>/dev/null || true)
switched=false
verified=false

on_exit() {
  local status=$?
  rm -f -- "$temporary_link"
  if [ "$switched" = true ] && [ "$verified" = false ]; then
    if [ -n "$previous" ]; then
      ln -s -- "$previous" "$temporary_link"
      mv -Tf -- "$temporary_link" "$current"
    else
      rm -f -- "$current"
    fi
    echo 'Verification failed; restored the previous release' >&2
  fi
  return "$status"
}
trap on_exit EXIT

probe() {
  local response
  response=$(mktemp)
  if ! curl -fsS --max-time 10 --resolve coupled.ru:443:127.0.0.1 \
    "https://coupled.ru$1" -o "$response"; then
    rm -f -- "$response"
    return 1
  fi
  if ! cmp -s -- "$release/index.html" "$response"; then
    rm -f -- "$response"
    return 1
  fi
  rm -f -- "$response"
}

ln -s -- "$target" "$temporary_link"
switched=true
mv -Tf -- "$temporary_link" "$current"
probe /
probe /login
verified=true

# Keep the current release, its predecessor, and the three newest releases.
mapfile -t releases < <(
  find "$root/releases" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %f\n' \
    | sort -nr | awk '{print $2}'
)
kept=0
for name in "${releases[@]}"; do
  [[ $name =~ ^[0-9a-f]{40}-[0-9]+-[0-9]+$ ]] || continue
  if [ "$name" = "$release_id" ] || [ "releases/$name" = "$previous" ] || [ "$kept" -lt 3 ]; then
    kept=$((kept + 1))
    continue
  fi
  if ! rm -rf -- "$root/releases/$name"; then
    echo "Could not prune old release: $name" >&2
  fi
done

echo "Activated $release_id"
