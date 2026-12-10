#!/bin/sh
set -eu

# Runtime-only configuration. Override this value when starting the container.
: "${API_UPSTREAM:=http://localhost:1503}"
export API_UPSTREAM

envsubst '${API_UPSTREAM}' < /etc/nginx/default.conf.template > /etc/nginx/conf.d/default.conf
exec nginx -g 'daemon off;'
