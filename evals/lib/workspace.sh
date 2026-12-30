# Sourced by the scaffold script of a case, which runs in an empty workspace.
# Usage: prepare_workspace <fixture> <case directory>
# Copies the fixture project, changes its starting state if the case has a base.patch, applies the case's change and leaves it as change.patch.
prepare_workspace() {
  set -euo pipefail
  local case_dir fixture
  case_dir="$(cd "$2" && pwd)"
  fixture="$(cd "$(dirname "${BASH_SOURCE[0]}")/../fixtures/$1" && pwd)"

  tar -C "$fixture" --exclude=bin --exclude=obj --exclude=node_modules -cf - . | tar -xf -
  git init -q -b main
  git config core.autocrlf false
  if [ -f "$case_dir/base.patch" ]; then
    git apply "$case_dir/base.patch"
  fi
  git add -A
  git -c user.name=dev -c user.email=dev@example.com commit -q -m "Initial commit"
  git apply "$case_dir/change.patch"
  cp "$case_dir/change.patch" change.patch
}
