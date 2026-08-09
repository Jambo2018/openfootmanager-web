#!/usr/bin/env bash

set -euo pipefail

project_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$project_dir"

platform="${OFM_DOCKER_PLATFORM:-linux/amd64}"
image_repository="${OFM_DOCKER_IMAGE_REPOSITORY:-openfootmanager-web}"
version="${OFM_DOCKER_VERSION:-$(node -p "JSON.parse(require('fs').readFileSync('package.json', 'utf8')).version")}"
output_dir="${OFM_DOCKER_OUTPUT_DIR:-$project_dir/docker-artifacts}"

case "$platform" in
  linux/amd64|linux/arm64) ;;
  *)
    printf 'Unsupported OFM_DOCKER_PLATFORM: %s\n' "$platform" >&2
    printf 'Supported values: linux/amd64, linux/arm64\n' >&2
    exit 2
    ;;
esac

target_arch="${platform#linux/}"
image_name="${image_repository##*/}"
image="${image_repository}:${version}"
artifact_name="${image_name}-${version}-linux-${target_arch}.tar"
artifact_path="${output_dir}/${artifact_name}"

mkdir -p "$output_dir"

printf 'Building %s for %s...\n' "$image" "$platform"
docker buildx build \
  --platform "$platform" \
  --tag "$image" \
  --load \
  "$project_dir"

printf 'Exporting image to %s...\n' "$artifact_path"
docker save --output "$artifact_path" "$image"

cp "$project_dir/compose.yaml" "$output_dir/compose.yaml"
cp "$project_dir/.env.example" "$output_dir/.env.example"
cp "$project_dir/docs/WEB_DOCKER_DEPLOYMENT.md" "$output_dir/WEB_DOCKER_DEPLOYMENT.md"

if command -v sha256sum >/dev/null 2>&1; then
  (
    cd "$output_dir"
    sha256sum "$artifact_name" > "${artifact_name}.sha256"
  )
else
  (
    cd "$output_dir"
    shasum -a 256 "$artifact_name" > "${artifact_name}.sha256"
  )
fi

printf '\nDocker artifact is ready:\n'
printf '  Image:    %s\n' "$image"
printf '  Platform: %s\n' "$platform"
printf '  Bundle:   %s\n' "$output_dir"
printf '  Archive:  %s\n' "$artifact_path"
