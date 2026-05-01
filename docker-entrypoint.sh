#!/bin/sh
set -e

mkdir -p /app/cache /app/data
chown -R nextjs:nodejs /app/cache /app/data

exec su-exec nextjs "$@"
