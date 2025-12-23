#!/bin/bash

# AciAi Bot - Fresh Start Script
# This script will clean everything and start fresh

clear

echo "╔══════════════════════════════════════════════════╗"
echo "║        ACIAI BOT - FRESH START SCRIPT            ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}⚠️  WARNING: This will delete session data!${NC}"
echo ""
echo "This script will:"
echo "  • Delete session folder"
echo "  • Clean npm cache"
echo "  • Reinstall dependencies"
echo "  • Start bot fresh"
echo ""

read -p "Continue? (y/N): " confirm

if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
    echo -e "${RED}Cancelled.${NC}"
    exit 0
fi

echo ""
echo -e "${GREEN}🧹 Starting cleanup...${NC}"
echo ""

# Stop any running bot
echo "🛑 Stopping running bots..."
pkill -f "node index.js" 2>/dev/null || true
pm2 delete all 2>/dev/null || true

sleep 2

# Delete session
if [ -d "session" ]; then
    echo "🗑️  Deleting session folder..."
    rm -rf session/
    echo -e "${GREEN}   ✓ Session deleted${NC}"
else
    echo -e "${YELLOW}   ⚠️  No session folder found${NC}"
fi

# Clean npm
echo "🧹 Cleaning npm cache..."
npm cache clean --force
echo -e "${GREEN}   ✓ Cache cleaned${NC}"

# Delete node_modules
if [ -d "node_modules" ]; then
    echo "🗑️  Deleting node_modules..."
    rm -rf node_modules/ package-lock.json
    echo -e "${GREEN}   ✓ Deleted${NC}"
fi

# Reinstall
echo ""
echo "📦 Reinstalling dependencies..."
npm install --legacy-peer-deps

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Install failed!${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}✅ Cleanup complete!${NC}"
echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║           READY FOR FRESH PAIRING!               ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}📝 IMPORTANT PAIRING STEPS:${NC}"
echo ""
echo "1. Make sure WhatsApp is LATEST VERSION"
echo "2. Logout from ALL linked devices first:"
echo "   WhatsApp > Linked Devices > Logout All"
echo ""
echo "3. Prepare to input pairing code FAST (60 sec limit)"
echo ""
echo "4. Run bot:"
echo -e "   ${GREEN}npm start${NC}"
echo ""
echo "5. When code appears, immediately:"
echo "   • Open WhatsApp"
echo "   • Linked Devices > Link a Device"
echo "   • Tap 'Link with phone number instead'"
echo "   • Input your number"
echo "   • Input pairing code (without dashes)"
echo ""
echo -e "${YELLOW}⏰ Remember: Code expires in 60 seconds!${NC}"
echo ""

read -p "Start bot now? (Y/n): " start

if [ "$start" != "n" ] && [ "$start" != "N" ]; then
    echo ""
    npm start
else
    echo ""
    echo -e "${GREEN}When ready, run: npm start${NC}"
    echo ""
fi
