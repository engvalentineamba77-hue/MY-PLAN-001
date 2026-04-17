#!/bin/bash

# MOSQUITO Vault Lock - Security Hardening
GOLD='\033[0;33m'
RESET='\033[0m'

echo -e "${GOLD}===> ACTIVATING THE VAULT PROTOCOL <===${RESET}"

# 1. Hardening .gitignore
echo -e "[VAULT] Securing sensitive local files..."
cat <<EOT >> .gitignore
.env
.env.local
backend/.env
vendor/
node_modules/
docker-compose.override.yml
storage/*.key
EOT

# 2. Guardian: Pre-commit Hook
HOOK_FILE=".git/hooks/pre-commit"
echo -e "[VAULT] Deploying Security Guardian Hook..."

cat <<EOT > $HOOK_FILE
#!/bin/bash
# MOSQUITO Guardian: Scan for hardcoded keys
GREP_RESULT=\$(grep -rE 'AI_API_KEY|STRIPE_SECRET|AWS_SECRET' ./backend --exclude-dir=vendor --exclude=.env)
if [ ! -z "\$GREP_RESULT" ]; then
    echo -e "\033[0;31m[❌ ALERT] Potential secrets detected in code:\033[0m"
    echo "\$GREP_RESULT"
    exit 1
fi
EOT

chmod +x $HOOK_FILE

echo -e "${GOLD}===> THE VAULT IS LOCKED <===${RESET}"