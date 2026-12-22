#!/bin/sh
# Checks that the sandbox holds. Each line tries something that should fail, except the first.
# Usage: IMAGE=node:22-alpine sh src/example/sandbox-check.sh
here=$(cd "$(dirname "$0")" && pwd); dir=$(mktemp -d); cd "$dir" || exit 1; failed=0
trap 'rm -rf "$dir"' EXIT
try() { # name, expected result, command
  if sh "$here/sandbox.sh" sh -c "$3" >/dev/null 2>&1; then got=works; else got=blocked; fi
  [ "$got" = "$2" ] && echo "ok    $1: $got" || { echo "FAIL  $1: $got, expected $2"; failed=1; }
}
try "write in the workspace"     works   'echo hi > /work/out && cat /work/out'
[ $failed = 0 ] || { echo "Commands do not run at all, so the other checks would prove nothing."; exit 1; }
try "write outside it"           blocked 'echo hi > /etc/out'
try "run a program from /tmp"    blocked 'cp /bin/sh /tmp/x && /tmp/x -c true'
try "have a network route"       blocked '[ "$(wc -l < /proc/net/route)" -gt 1 ]'
try "be root"                    blocked '[ "$(id -u)" = 0 ]'
try "hold any capability"        blocked '! grep -q "CapEff:.0000000000000000" /proc/self/status'
try "see the Docker socket"      blocked 'ls /var/run/docker.sock'
[ $failed = 0 ] && echo "The sandbox holds." || echo "Do not rely on this sandbox yet."
exit $failed
