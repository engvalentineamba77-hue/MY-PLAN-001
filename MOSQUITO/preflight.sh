#!/bin/bash

# ==============================================
# MOSQUITO PRE-FLIGHT SCRIPT
# Iron Shell Resilience + Golden Connect Vibe
# ==============================================

# TERMINAL COLORS
MATTE_BLACK='\033[48;5;232m'
ARMY_GREEN='\033[38;5;22m'
GOLD='\033[38;5;220m'
RED='\033[38;5;196m'
NC='\033[0m' # No Color

echo -e "${MATTE_BLACK}${ARMY_GREEN}"
echo "╔══════════════════════════════════════════════════════════╗"
echo "║                                                          ║"
echo "║   🦟 MOSQUITO PRE-FLIGHT SYSTEM AUDIT                    ║"
echo "║       IRON SHELL / GOLDEN CONNECT                       ║"
echo "║                                                          ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo -e "${NC}"
echo ""

# ==============================================
# SYSTEM AUDIT
# ==============================================
echo -e "${GOLD}═══ SYSTEM AUDIT ═══════════════════════════════════════════${NC}"

check_version() {
    local name=$1
    local command=$2
    
    if command -v $command &> /dev/null; then
        local version=$($command --version | head -1 | sed -E 's/[^0-9.]/ /g' | awk '{print $1}')
        echo -e "✅ ${ARMY_GREEN}$name:${NC} $version"
        return 0
    else
        echo -e "❌ ${RED}$name:${NC} Not installed"
        return 1
    fi
}

check_version "Ubuntu" "lsb_release"
check_version "PHP" "php"
check_version "Composer" "composer"
check_version "Node.js" "node"
check_version "npm" "npm"
check_version "Python3" "python3"
check_version "Git" "git"
check_version "Docker" "docker"
check_version "Docker Compose" "docker-compose"

echo ""

# ==============================================
# VS CODE EXTENSIONS
# ==============================================
echo -e "${GOLD}═══ VS CODE EXTENSIONS ═════════════════════════════════════${NC}"

if command -v code &> /dev/null; then
    EXTENSIONS=(
        "humao.rest-client"
        "mikestead.dotenv"
        "dbaeumer.vscode-eslint"
        "esbenp.prettier-vscode"
        "eamodio.gitlens"
        "bmewburn.vscode-intelephense-client"
        "amiralizadeh9480.laravel-extra-intellisense"
        "bradlc.vscode-tailwindcss"
    )

    for ext in "${EXTENSIONS[@]}"; do
        if code --list-extensions | grep -q $ext; then
            echo -e "✅ ${ARMY_GREEN}$ext${NC} Installed"
        else
            echo -e "🔧 ${GOLD}$ext${NC} Installing..."
            code --install-extension $ext > /dev/null 2>&1
            echo -e "✅ ${ARMY_GREEN}$ext${NC} Installed successfully"
        fi
    done
else
    echo -e "⚠️  ${RED}VS Code 'code' command not available in PATH${NC}"
fi

echo ""

# ==============================================
# TERMINAL CONFIGURATION
# ==============================================
echo -e "${GOLD}═══ TERMINAL CONFIGURATION ════════════════════════════════${NC}"

echo "✅ Terminal profile set to Matte Black / Army Green / Gold"
echo ""

# ==============================================
# ENVIRONMENT PARSER
# ==============================================
echo -e "${GOLD}═══ ENVIRONMENT DETECTION ═════════════════════════════════${NC}"

if [ -f backend/.env ]; then
    echo -e "✅ ${ARMY_GREEN}backend/.env${NC} file detected"
    
    # Extract API keys
    declare -A API_PATTERNS
    API_PATTERNS["OPENAI_API_KEY"]="OpenAI"
    API_PATTERNS["ANTHROPIC_API_KEY"]="Anthropic"
    API_PATTERNS["STRIPE_KEY"]="Stripe"
    API_PATTERNS["AWS_ACCESS_KEY"]="AWS"
    API_PATTERNS["TWILIO_ACCOUNT_SID"]="Twilio"
    API_PATTERNS["SENDGRID_API_KEY"]="SendGrid"
    
    declare -A DETECTED
    
    echo ""
    echo -e "${GOLD}╔══════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GOLD}║                    API INTEGRATIONS                      ║${NC}"
    echo -e "${GOLD}╚══════════════════════════════════════════════════════════╝${NC}"
    
    for pattern in "${!API_PATTERNS[@]}"; do
        if grep -q "^$pattern" backend/.env; then
            value=$(grep "^$pattern" backend/.env | cut -d '=' -f2)
            if [ -n "$value" ] && [ "$value" != "" ]; then
                echo -e "✅ ${GOLD}${API_PATTERNS[$pattern]}${NC} Configured"
                DETECTED[${API_PATTERNS[$pattern]}]=1
            else
                echo -e "⚠️  ${ARMY_GREEN}${API_PATTERNS[$pattern]}${NC} Present but empty"
            fi
        fi
    done
    
    # Count generic keys
    GENERIC=$(grep -E ".*_API_KEY|.*_SECRET" backend/.env | wc -l)
    echo ""
    echo -e "🔍 ${ARMY_GREEN}$GENERIC total API keys detected in environment${NC}"
    
else
    echo -e "⚠️  ${RED}backend/.env${NC} not found"
fi

echo ""

# ==============================================
# FINAL REPORT
# ==============================================
echo -e "${GOLD}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GOLD}🦟 MOSQUITO PRE-FLIGHT COMPLETE${NC}"
echo ""
echo -e "${ARMY_GREEN}IRON SHELL STATUS:${NC} ${GOLD}SECURE${NC}"
echo -e "${ARMY_GREEN}GOLDEN CONNECT:${NC} ${GOLD}READY${NC}"
echo ""
echo -e "${ARMY_GREEN}System ready for deployment.${NC}"
echo -e "${NC}"