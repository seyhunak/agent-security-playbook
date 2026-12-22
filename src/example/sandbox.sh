#!/bin/sh
# Run a command in a locked-down container that can change only ./work and has no network.
# Usage: IMAGE=node:22-alpine sh sandbox.sh node task.js
set -eu
mkdir -p work
exec docker run --rm --init --entrypoint "" \
  --network none \
  --read-only --tmpfs /tmp:rw,noexec,nosuid,size=64m \
  --mount "type=bind,src=$PWD/work,dst=/work" --workdir /work \
  --user "$(id -u):$(id -g)" \
  --cap-drop ALL --security-opt no-new-privileges \
  --pids-limit 256 --memory 1g --cpus 2 \
  "${IMAGE:?set IMAGE to a pinned image}" "$@"
