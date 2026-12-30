# syntax=docker/dockerfile:1

FROM rust:1.85-slim-bookworm AS builder
WORKDIR /app

COPY Cargo.toml Cargo.lock* ./
RUN mkdir src && echo 'fn main() {}' > src/main.rs && cargo build --release && rm -rf src

COPY src ./src
RUN touch src/main.rs && cargo build --release

FROM debian:bookworm-slim AS runtime
RUN apt-get update \
    && apt-get install -y --no-install-recommends gcc g++ python3 ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN useradd --create-home --shell /bin/bash mcpcbox

WORKDIR /app
COPY --from=builder /app/target/release/mcpcbox /usr/local/bin/mcpcbox

USER mcpcbox
ENV MCPCBOX_ADDR=0.0.0.0:2359
EXPOSE 2359

CMD ["mcpcbox"]
