#!/bin/bash

# AciAi Bot - Auto Start Script
# By: Aci

clear

echo "╔══════════════════════════════════════════════╗"
echo "║       ACIAI BOT - AUTO START SCRIPT          ║"
echo "╚══════════════════════════════════════════════╝"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js
echo -n "🔍 Checking Node.js... "
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓ Installed${NC} ($NODE_VERSION)"
else
    echo -e "${RED}✗ Not found${NC}"
    echo ""
    echo "Please install Node.js first:"
    echo "  Termux: pkg install nodejs"
    echo "  Ubuntu: sudo apt install nodejs"
    echo "  MacOS:  brew install node"
    exit 1
fi

# Check npm
echo -n "🔍 Checking npm... "
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo -e "${GREEN}✓ Installed${NC} ($NPM_VERSION)"
else
    echo -e "${RED}✗ Not found${NC}"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo ""
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    npm install
    
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to install dependencies${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ Dependencies installed${NC}"
else
    echo -e "${GREEN}✓ Dependencies already installed${NC}"
fi

# Check config.js
echo -n "🔍 Checking config.js... "
if [ -f "config.js" ]; then
    echo -e "${GREEN}✓ Found${NC}"
    
    # Check if API keys are set
    if grep -q "YOUR_GEMINI_API_KEY" config.js; then
        echo -e "${YELLOW}⚠️  Warning: Gemini API key belum diset!${NC}"
        echo "   Dapatkan gratis di: https://makersuite.google.com/app/apikey"
    fi
else
    echo -e "${RED}✗ Not found${NC}"
    exit 1
fi

# Check session folder
if [ ! -d "session" ]; then
    mkdir -p session/auth_info
    echo "📁 Created session folder"
fi

# Check database folder
if [ ! -d "database" ]; then
    mkdir -p database
    echo "📁 Created database folder"
fi

# Clean old temp files
if [ -d "temp" ]; then
    echo "🧹 Cleaning temp files..."
    find temp -type f -mtime +1 -delete 2>/dev/null
fi

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║            STARTING BOT...                   ║"
echo "╚══════════════════════════════════════════════╝"
echo ""

# Start bot
node index.js

# If bot exits with error
if [ $? -ne 0 ]; then
    echo ""
    echo -e "${RED}❌ Bot stopped with error${NC}"
    echo ""
    echo "Troubleshooting tips:"
    echo "1. Check your internet connection"
    echo "2. Verify config.js settings"
    echo "3. Check logs/ folder for errors"
    echo "4. Try: rm -rf session/ && npm start"
    echo ""
    exit 1
fi