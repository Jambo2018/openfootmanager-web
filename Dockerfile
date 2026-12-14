
ARG NODE_VERSION=24.15.0
ARG RUST_VERSION=1.97.1
ARG TARGETPLATFORM=linux/arm64

FROM --platform=$BUILDPLATFORM node:${NODE_VERSION}-bookworm-slim AS frontend-builder
WORKDIR /build
COPY package.json pnpm-lock.yaml ./
RUN corepack enable \
    && corepack prepare pnpm@11.0.9 --activate \
    && pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

FROM --platform=$BUILDPLATFORM rust:${RUST_VERSION}-bookworm AS rust-builder
ARG TARGETARCH
WORKDIR /build/src-tauri
COPY src-tauri ./
# Use a sparse registry mirror for both the index and crate archives. Without
# source replacement Cargo still downloads archives from static.crates.io.
RUN mkdir -p /root/.cargo \
    && printf '%s\n' \
        '[source.crates-io]' \
        'replace-with = "rsproxy"' \
        '[source.rsproxy]' \
        'registry = "sparse+https://rsproxy.cn/index/"' \
        > /root/.cargo/config.toml
RUN if [ "$TARGETARCH" = "amd64" ] && [ "$(dpkg --print-architecture)" != "amd64" ]; then \
        sed -i \
            -e 's|deb.debian.org|mirrors.aliyun.com|g' \
            -e 's|security.debian.org|mirrors.aliyun.com|g' \
            /etc/apt/sources.list.d/debian.sources \
        && apt-get update \
        && apt-get install --no-install-recommends -y gcc-x86-64-linux-gnu g++-x86-64-linux-gnu \
        && rm -rf /var/lib/apt/lists/* \
        && rustup target add x86_64-unknown-linux-gnu \
        && CC_x86_64_unknown_linux_gnu=x86_64-linux-gnu-gcc \
           CXX_x86_64_unknown_linux_gnu=x86_64-linux-gnu-g++ \
           CARGO_TARGET_X86_64_UNKNOWN_LINUX_GNU_LINKER=x86_64-linux-gnu-gcc \
           cargo build --locked --release -p ofm_web --target x86_64-unknown-linux-gnu \
        && cp target/x86_64-unknown-linux-gnu/release/ofm_web /build/ofm-web; \
    else \
        cargo build --locked --release -p ofm_web \
        && cp target/release/ofm_web /build/ofm-web; \
    fi

FROM --platform=$BUILDPLATFORM debian:bookworm-slim AS runtime

LABEL org.opencontainers.image.title="OpenFoot Manager Web"
LABEL org.opencontainers.image.description="Independent web-only fork of OpenFoot Manager"
LABEL org.opencontainers.image.source="https://github.com/Jambo2018/openfootmanager-web"
LABEL org.opencontainers.image.licenses="GPL-3.0-only"
RUN sed -i \
        -e 's|deb.debian.org|mirrors.aliyun.com|g' \
        -e 's|security.debian.org|mirrors.aliyun.com|g' \
        /etc/apt/sources.list.d/debian.sources \
    && apt-get update \
    && apt-get install --no-install-recommends -y ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --gid 10001 ofm \
    && useradd --uid 10001 --gid ofm --no-create-home --home-dir /nonexistent ofm

WORKDIR /app
COPY --from=rust-builder /build/ofm-web /usr/local/bin/ofm-web
COPY --from=frontend-builder /build/dist /app/public
COPY LICENSE.md NOTICE.md /app/

ENV OFM_HOST=0.0.0.0 \
    OFM_PORT=8080 \
    OFM_DATA_DIR=/data \
    OFM_STATIC_DIR=/app/public

RUN mkdir -p /data \
    && chown -R ofm:ofm /data /app

USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/ofm-web"]
