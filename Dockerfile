# syntax=docker/dockerfile:1

ARG NODE_VERSION=24.15.0
ARG RUST_VERSION=1.97.1

FROM node:${NODE_VERSION}-bookworm-slim AS frontend-builder
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM rust:${RUST_VERSION}-bookworm AS rust-builder
WORKDIR /build/src-tauri
COPY src-tauri ./
RUN cargo build --locked --release -p ofm_web

FROM debian:bookworm-slim AS runtime
RUN apt-get update \
    && apt-get install --no-install-recommends -y ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --gid 10001 ofm \
    && useradd --uid 10001 --gid ofm --no-create-home --home-dir /nonexistent ofm

WORKDIR /app
COPY --from=rust-builder /build/src-tauri/target/release/ofm_web /usr/local/bin/ofm-web
COPY --from=frontend-builder /build/dist /app/public

ENV OFM_HOST=0.0.0.0 \
    OFM_PORT=8080 \
    OFM_DATA_DIR=/data \
    OFM_STATIC_DIR=/app/public

RUN mkdir -p /data \
    && chown -R ofm:ofm /data /app

USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/ofm-web"]
