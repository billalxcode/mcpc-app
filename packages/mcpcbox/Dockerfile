# syntax=docker/dockerfile:1

FROM rust:1-slim-bookworm AS builder
WORKDIR /app

COPY Cargo.toml Cargo.lock* ./
RUN mkdir src && echo 'fn main() {}' > src/main.rs && cargo build --release && rm -rf src

COPY src ./src
RUN touch src/main.rs && cargo build --release

FROM debian:bookworm-slim AS runtime
RUN apt-get update \
    && apt-get install -y --no-install-recommends gcc g++ python3 pypy3 rustc golang-go openjdk-17-jdk-headless ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --gid 10001 mcpcbox \
    && useradd --uid 10001 --gid 10001 --no-create-home --shell /usr/sbin/nologin mcpcbox \
    && mkdir -p /var/lib/mcpcbox/runs \
    && chown -R 10001:10001 /var/lib/mcpcbox \
    && chmod 0700 /var/lib/mcpcbox /var/lib/mcpcbox/runs \
    && chmod 0700 /root /home

COPY --from=builder /app/target/release/mcpcbox /usr/local/bin/mcpcbox
RUN chmod 0755 /usr/local/bin/mcpcbox

USER 10001:10001
WORKDIR /var/lib/mcpcbox/runs

ENV MCPCBOX_ADDR=0.0.0.0:2359
ENV MCPCBOX_RUN_DIR=/var/lib/mcpcbox/runs
ENV TMPDIR=/var/lib/mcpcbox/runs
EXPOSE 2359

CMD ["mcpcbox"]
