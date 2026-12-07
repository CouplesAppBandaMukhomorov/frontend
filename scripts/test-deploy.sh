#!/usr/bin/env bash
set -euo pipefail

script_dir=$(cd "$(dirname "$0")" && pwd)
test_root=$(mktemp -d)
trap 'rm -rf -- "$test_root"' EXIT

old_id=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa-1-1
new_id=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb-2-1
mkdir -p "$test_root/releases/$old_id" "$test_root/releases/$new_id" "$test_root/bin"
printf 'old release\n' > "$test_root/releases/$old_id/index.html"
printf 'new release\n' > "$test_root/releases/$new_id/index.html"
ln -s "releases/$old_id" "$test_root/current"

cat > "$test_root/bin/curl" <<'EOF'
#!/usr/bin/env bash
if [ "${FAKE_CURL_FAIL_LOGIN:-}" = 1 ]; then
  for arg in "$@"; do
    if [ "$arg" = https://coupled.ru/login ]; then
      exit 22
    fi
  done
fi
while [ "$#" -gt 0 ]; do
  if [ "$1" = -o ]; then
    cp "$DEPLOY_ROOT/current/index.html" "$2"
    exit
  fi
  shift
done
exit 1
EOF
chmod +x "$test_root/bin/curl"

if PATH="$test_root/bin:$PATH" DEPLOY_ROOT="$test_root" FAKE_CURL_FAIL_LOGIN=1 \
  bash "$script_dir/deploy.sh" "$new_id" > /dev/null 2>&1; then
  echo 'Expected the failed probe to reject the release' >&2
  exit 1
fi
test "$(readlink "$test_root/current")" = "releases/$old_id"

PATH="$test_root/bin:$PATH" DEPLOY_ROOT="$test_root" bash "$script_dir/deploy.sh" "$new_id"
test "$(readlink "$test_root/current")" = "releases/$new_id"
echo 'Release switching and rollback passed'
