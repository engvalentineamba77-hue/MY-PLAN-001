#!/bin/bash

# MOSQUITO Pre-flight Audit - Iron Shell Resilience
# Colors
GOLD='\033[0;33m'
ARMY_GREEN='\033[0;32m'
MATTE_BLACK='\033[0;30m'
RESET='\033[0m'

echo -e "${GOLD}===> INITIALIZING MOSQUITO PRE-FLIGHT AUDIT <===${RESET}"

# 1. System Audit
echo -e "${ARMY_GREEN}[AUDIT] Checking System Versions...${RESET}"
lsb_release -d
node -v | sed 's/^/Node.js: /'
php -v | head -n 1
composer -v | head -n 1
python3 --version
git --version
docker -v

# 2. VS Code Setup
if command -v code >/dev/null; then
    echo -e "${ARMY_GREEN}[SETUP] Installing Specialist VS Code Extensions...${RESET}"
    extensions=(
        "humao.rest-client"
        "mikestead.dotenv"
        "dbaeumer.vscode-eslint"
        "esbenp.prettier-vscode"
        "eamodio.gitlens"
        "bmewburn.vscode-intelephense-client"
        "neilraymond.laravel-extra-intellisense"
    )
    for ext in "${extensions[@]}"; do
        code --install-extension $ext --force
    done
else
    echo -e "${GOLD}[WARN] VS Code 'code' command not found. Skipping extension install.${RESET}"
fi

# 3. Visual Polish (Terminal Instructions)
echo -e "${GOLD}===> VISUAL POLISH: ACTION REQUIRED <===${RESET}"
echo -e "To achieve the 'Sophisticated Street-Luxury' aesthetic, update your Terminal Profile:"
echo -e " - Background: #0A0A0A (Matte Black)"
echo -e " - Text: #4B5320 (Army Green)"
echo -e " - Cursor/Highlights: #D4AF37 (Gold)"

# 4. Directory Matryoshka
echo -e "${ARMY_GREEN}[SETUP] Forging the Matryoshka Structure...${RESET}"
mkdir -p backend mobile vibe

echo -e "${GOLD}===> IRON SHELL FORGED: PRE-FLIGHT COMPLETE <===${RESET}"
chmod +x "$0"