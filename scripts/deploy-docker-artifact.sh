#!/usr/bin/env bash

set -euo pipefail

project_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$project_dir"

dry_run=0
if [[ "${1:-}" == "--dry-run" ]]; then
  dry_run=1
  shift
fi

if [[ $# -ne 0 ]]; then
  printf 'Usage: OFM_DEPLOY_HOST=<server> pnpm run docker:deploy -- [--dry-run]\n' >&2
  exit 2
fi

deploy_host="${OFM_DEPLOY_HOST:-}"
deploy_user="${OFM_DEPLOY_USER:-root}"
deploy_port="${OFM_DEPLOY_PORT:-22}"
deploy_dir="/opt/openfootmanager-web/app"
data_dir="/opt/openfootmanager-web/data"
platform="${OFM_DOCKER_PLATFORM:-linux/amd64}"
output_dir="${OFM_DOCKER_OUTPUT_DIR:-$project_dir/docker-artifacts}"
skip_build="${OFM_SKIP_BUILD:-0}"

if [[ -z "$deploy_host" ]]; then
  printf 'OFM_DEPLOY_HOST is required.\n' >&2
  exit 2
fi

if [[ ! "$deploy_host" =~ ^[A-Za-z0-9.-]+$ ]]; then
  printf 'OFM_DEPLOY_HOST must be an IPv4 address or DNS name.\n' >&2
  exit 2
fi

if [[ ! "$deploy_user" =~ ^[A-Za-z0-9._-]+$ ]]; then
  printf 'OFM_DEPLOY_USER contains unsupported characters.\n' >&2
  exit 2
fi

if [[ ! "$deploy_port" =~ ^[0-9]+$ ]] || (( deploy_port < 1 || deploy_port > 65535 )); then
  printf 'OFM_DEPLOY_PORT must be between 1 and 65535.\n' >&2
  exit 2
fi

case "$platform" in
  linux/amd64|linux/arm64) ;;
  *)
    printf 'Unsupported OFM_DOCKER_PLATFORM: %s\n' "$platform" >&2
    exit 2
    ;;
esac

version="${OFM_DOCKER_VERSION:-$(node -p "JSON.parse(require('fs').readFileSync('package.json', 'utf8')).version")}"
image_repository="${OFM_DOCKER_IMAGE_REPOSITORY:-openfootmanager-web}"
image_name="${image_repository##*/}"
target_arch="${platform#linux/}"
artifact_name="${image_name}-${version}-linux-${target_arch}.tar"
checksum_name="${artifact_name}.sha256"
bundle_name="${image_name}-deploy-${version}-linux-${target_arch}.tar.gz"
bundle_path="${output_dir}/${bundle_name}"
remote_bundle="/tmp/${bundle_name}"
remote="${deploy_user}@${deploy_host}"

if [[ "$skip_build" != "1" ]]; then
  if (( dry_run == 1 )); then
    printf '[dry-run] pnpm run docker:artifact\n'
  else
    pnpm run docker:artifact
  fi
fi

required_files=(
  "$artifact_name"
  "$checksum_name"
  "compose.yaml"
  ".env.example"
)

for file in "${required_files[@]}"; do
  if [[ ! -f "${output_dir}/${file}" ]]; then
    printf 'Missing deployment artifact: %s\n' "${output_dir}/${file}" >&2
    exit 1
  fi
done

printf 'Deployment target: %s:%s\n' "$remote" "$deploy_port"
printf 'Remote app dir:   %s\n' "$deploy_dir"
printf 'Remote data dir:  %s\n' "$data_dir"
printf 'Image platform:   %s\n' "$platform"

if (( dry_run == 1 )); then
  printf '[dry-run] package %s\n' "$bundle_path"
  printf '[dry-run] upload to %s:%s\n' "$remote" "$remote_bundle"
  printf '[dry-run] verify checksum and docker load %s\n' "$artifact_name"
  printf '[dry-run] docker compose up -d --no-build --force-recreate\n'
  exit 0
fi

for command_name in tar scp ssh; do
  if ! command -v "$command_name" >/dev/null 2>&1; then
    printf 'Required command not found: %s\n' "$command_name" >&2
    exit 1
  fi
done

tar -czf "$bundle_path" -C "$output_dir" "${required_files[@]}"

printf 'Uploading %s...\n' "$bundle_name"
scp -P "$deploy_port" "$bundle_path" "${remote}:${remote_bundle}"

printf 'Importing image and recreating the remote container...\n'
ssh -p "$deploy_port" "$remote" bash -s -- \
  "$remote_bundle" \
  "$deploy_dir" \
  "$data_dir" \
  "$artifact_name" \
  "$checksum_name" \
  "$target_arch" <<'REMOTE_SCRIPT'
set -euo pipefail

remote_bundle="$1"
deploy_dir="$2"
data_dir="$3"
artifact_name="$4"
checksum_name="$5"
target_arch="$6"

server_arch="$(uname -m)"
case "${server_arch}:${target_arch}" in
  x86_64:amd64|aarch64:arm64) ;;
  *)
    printf 'Server architecture %s does not match image architecture %s.\n' \
      "$server_arch" "$target_arch" >&2
    exit 1
    ;;
esac

command -v docker >/dev/null 2>&1
docker compose version >/dev/null

mkdir -p "$deploy_dir" "$data_dir"
tar -xzf "$remote_bundle" -C "$deploy_dir"
cd "$deploy_dir"

sha256sum -c "$checksum_name"
docker load -i "$artifact_name"

if [[ ! -f .env ]]; then
  cp .env.example .env
fi

chown -R 10001:10001 "$data_dir"
chmod 750 "$data_dir"

docker compose config >/dev/null
docker compose up -d --no-build --force-recreate
docker compose ps

if command -v curl >/dev/null 2>&1; then
  curl --fail --silent --show-error http://127.0.0.1:8080/health/ready
else
  docker compose exec -T openfootmanager-web \
    curl --fail --silent --show-error http://127.0.0.1:8080/health/ready
fi
printf '\nDeployment completed successfully.\n'

rm -f "$remote_bundle"
REMOTE_SCRIPT
