#!/bin/bash
# ALPHA MD Railway deployment helper
# Run this script from your ALPHA MD project folder.

set -e

BOLD='\033[1m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}"
echo "╔═══════════════════════════════════════╗"
echo "║       ALPHA MD Railway Deployer        ║"
echo "║          by ALPHA MD            ║"
echo "╚═══════════════════════════════════════╝"
echo -e "${NC}"

# Install railway CLI if not present
if ! command -v railway &>/dev/null; then
    echo -e "${YELLOW}📦 Installing Railway CLI...${NC}"
    curl -fsSL https://railway.app/install.sh | sh
    export PATH="$HOME/.railway/bin:$PATH"
fi

# Check login
if ! railway whoami &>/dev/null; then
    echo -e "${YELLOW}🔑 Please login to Railway:${NC}"
    railway login
fi

echo ""
echo -e "${BOLD}📋 Enter your bot details:${NC}"
echo ""

read -rp "Session ID (ALPHA-MD/ALPHA-MD_xxxxx): " SESSION_ID
if [ -z "$SESSION_ID" ]; then
    echo -e "${RED}❌ Session ID is required!${NC}"
    exit 1
fi

read -rp "Owner WhatsApp number (e.g. 923008891580): " OWNER_NUMBER
OWNER_NUMBER=${OWNER_NUMBER:-923008891580}

read -rp "Bot name (default: ALPHA MD): " BOT_NAME
BOT_NAME=${BOT_NAME:-'✦ 𝐀𝐋𝐏𝐇𝐀 𝐌𝐃 ✦'}

read -rp "MongoDB URL (recommended, press Enter to skip): " MONGO_URL

read -rp "Timezone (default: Asia/Karachi): " TIMEZONE
TIMEZONE=${TIMEZONE:-Asia/Karachi}

echo ""
echo -e "${YELLOW}🚀 Starting deployment...${NC}"
echo ""

# Clone if not in repo
if [ ! -f "railway.json" ]; then
    echo -e "${YELLOW}📦 Cloning your ALPHA MD repository...${NC}"
    if [ -z "${ALPHA_MD_REPO_URL:-}" ]; then echo "Set ALPHA_MD_REPO_URL to your own ALPHA MD Git repository."; exit 1; fi
    git clone "$ALPHA_MD_REPO_URL" alpha-md-deploy
    cd alpha-md-deploy
fi

# Init railway project
echo -e "${YELLOW}📱 Creating Railway project...${NC}"
railway init --name "alpha-md-bot"

# Set environment variables
echo -e "${YELLOW}⚙️ Setting environment variables...${NC}"
railway variables set \
    SESSION_ID="$SESSION_ID" \
    OWNER_NUMBER="$OWNER_NUMBER" \
    BOT_NAME="$BOT_NAME" \
    TIMEZONE="$TIMEZONE" \
    COMMAND_MODE="public"

[ -n "$MONGO_URL" ] && railway variables set MONGO_URL="$MONGO_URL"

# Deploy
echo -e "${YELLOW}📤 Deploying to Railway (this may take 3-5 minutes)...${NC}"
railway up --detach

echo ""
echo -e "${GREEN}╔═══════════════════════════════════════╗${NC}"
echo -e "${GREEN}║        ✅ Deployment Complete!        ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════╝${NC}"
echo ""
echo -e "${BOLD}Logs:${NC}    railway logs"
echo -e "${BOLD}Status:${NC}  railway status"
echo -e "${BOLD}Open:${NC}    railway open"
echo ""
echo -e "${CYAN}📱 Scan QR or use Session ID to connect your WhatsApp!${NC}"
