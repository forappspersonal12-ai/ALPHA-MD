#!/bin/bash
set -e

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "   ✦ ALPHA MD WhatsApp Bot Installer ✦"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ "$EUID" -ne 0 ]; then
  echo "Please run as root (sudo bash lib/install.sh)"
  exit 1
fi

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_DIR"

if [ ! -f package.json ]; then
  echo "❌ package.json not found. Extract the ALPHA MD ZIP first."
  exit 1
fi

echo "📦 Installing system dependencies..."
apt-get update -qq
apt-get install -y curl git ffmpeg libvips-dev build-essential libwebp-dev

if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d'.' -f1 | tr -d 'v')" -lt 20 ]; then
  echo "📦 Installing Node.js 20..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi

echo "✅ Node.js $(node -v) installed"
echo "📦 Installing ALPHA MD packages..."
npm install --legacy-peer-deps

if [ ! -f .env ]; then
  cp .env.example .env
  echo "⚠️ Edit .env and add your own private API / Telegram tokens if required."
fi

if ! command -v pm2 >/dev/null 2>&1; then
  npm install -g pm2
fi

echo ""
echo "✅ ALPHA MD installation complete!"
echo "1. Edit config: nano $PROJECT_DIR/.env"
echo "2. Start bot:   cd $PROJECT_DIR && pm2 start index.js --name alpha-md"
echo "3. View logs:   pm2 logs alpha-md"
echo "4. Auto-start:  pm2 startup && pm2 save"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
