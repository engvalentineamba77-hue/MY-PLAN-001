#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

usage() {
  cat <<EOF
Usage: bash scripts/setup-dev.sh [--check|--install|--extensions|--copy-env|--all]

Options:
  --check       Validate required system packages, development tools, and VS Code extensions.
  --install     Install Ubuntu development packages (Node.js, npm, Python, Git, Docker).
  --extensions  Install recommended VS Code extensions.
  --copy-env    Copy sample env files to .env locations if missing.
  --all         Run install, extensions, copy-env, and check in sequence.
EOF
}

install_packages() {
  if ! command -v apt-get >/dev/null 2>&1; then
    echo "ERROR: apt-get not found. This installer is designed for Ubuntu."
    return 1
  fi

  echo "Installing Ubuntu development packages..."
  if ! sudo apt-get update; then
    echo "WARNING: apt-get update failed; continuing with best-effort installation."
  fi
  sudo apt-get install -y git curl wget nodejs npm python3 python3-pip docker.io >/dev/null 2>&1 || true

  echo "Attempting to install Docker Compose support..."
  if sudo apt-get install -y docker-compose-plugin docker-compose >/dev/null 2>&1; then
    echo "Docker Compose packages installed via apt."
  else
    echo "Apt package for docker-compose is not available. Installing fallback binary..."
    sudo apt-get install -y curl
    local compose_url="https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)"
    sudo curl -L "$compose_url" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
  fi

  if command -v docker-compose >/dev/null 2>&1; then
    echo "Docker Compose binary installed: $(docker-compose --version)"
  elif docker compose version >/dev/null 2>&1; then
    echo "Docker Compose plugin is available."
  else
    echo "WARNING: Docker Compose is not installed. Please install docker-compose or docker-compose-plugin manually."
  fi
}

install_extensions() {
  if ! command -v code >/dev/null 2>&1; then
    echo "ERROR: VS Code CLI not found. Install VS Code and enable the 'code' command in PATH."
    return 1
  fi

  local extensions=(
    "dbaeumer.vscode-eslint"
    "esbenp.prettier-vscode"
    "ms-python.python"
    "ms-azuretools.vscode-docker"
    "ms-vscode.azurecli"
    "mhutchie.git-graph"
    "eamodio.gitlens"
  )

  echo "Installing recommended VS Code extensions..."
  for ext in "${extensions[@]}"; do
    code --install-extension "$ext" --force
  done
  echo "VS Code recommended extensions installed."
}

copy_env_files() {
  local samples=(".env.example" "backend/laravel/.env.example")
  for sample in "${samples[@]}"; do
    local target="${sample%.example}"
    if [ -f "$sample" ] && [ ! -f "$target" ]; then
      cp "$sample" "$target"
      echo "Copied $sample → $target"
    elif [ -f "$target" ]; then
      echo "$target already exists, skipping copy."
    fi
  done
}

check_tools() {
  echo "Checking required tools..."
  local tools=(git npm node python3 pip3 docker code)
  for tool in "${tools[@]}"; do
    if command -v "$tool" >/dev/null 2>&1; then
      printf "  %-15s OK\n" "$tool"
    else
      printf "  %-15s MISSING\n" "$tool"
    fi
  done

  if ! command -v docker-compose >/dev/null 2>&1; then
    if docker compose version >/dev/null 2>&1; then
      printf "  %-15s OK\n" "docker-compose"
    else
      printf "  %-15s MISSING\n" "docker-compose"
    fi
  else
    printf "  %-15s OK\n" "docker-compose"
  fi

  if command -v code >/dev/null 2>&1; then
    echo "Checking VS Code extension recommendations..."
    local missing=0
    for ext in dbaeumer.vscode-eslint esbenp.prettier-vscode ms-python.python ms-azuretools.vscode-docker ms-vscode.azurecli mhutchie.git-graph eamodio.gitlens; do
      if ! code --list-extensions | grep -qFx "$ext"; then
        echo "  Missing extension: $ext"
        missing=1
      fi
    done
    if [ "$missing" -eq 0 ]; then
      echo "  All recommended VS Code extensions are installed."
    fi
  fi
}

if [ "$#" -eq 0 ]; then
  usage
  exit 1
fi

case "$1" in
  --check)
    check_tools
    ;;
  --install)
    install_packages
    ;;
  --extensions)
    install_extensions
    ;;
  --copy-env)
    copy_env_files
    ;;
  --all)
    install_packages
    install_extensions
    copy_env_files
    check_tools
    ;;
  *)
    usage
    exit 1
    ;;
esac
