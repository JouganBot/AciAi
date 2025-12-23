#!/bin/bash

# AciAi Bot - Pairing Diagnostic Script
# By: Aci

clear

echo "╔══════════════════════════════════════════════════╗"
echo "║     ACIAI BOT - PAIRING DIAGNOSTIC TOOL          ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔍 Checking System...${NC}"
echo ""

# Check Node.js
echo -n "📦 Node.js: "
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓ Installed${NC} ($NODE_VERSION)"
    
    # Check if version is >= 16
    NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1 | sed 's/v//')
    if [ "$NODE_MAJOR" -lt 16 ]; then
        echo -e "   ${YELLOW}⚠️  Warning: Node.js < 16, recommended to upgrade${NC}"
    fi
else
    echo -e "${RED}✗ Not installed${NC}"
    exit 1
fi

# Check npm
echo -n "📦 npm: "
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo -e "${GREEN}✓ Installed${NC} ($NPM_VERSION)"
else
    echo -e "${RED}✗ Not installed${NC}"
    exit 1
fi

# Check Baileys version
echo -n "📦 Baileys: "
if [ -d "node_modules/@whiskeysockets/baileys" ]; then
    BAILEYS_VERSION=$(npm list @whiskeysockets/baileys --depth=0 2>/dev/null | grep baileys | awk '{print $2}' | sed 's/@//')
    echo -e "${GREEN}✓ Installed${NC} ($BAILEYS_VERSION)"
    
    # Check if version is >= 6.7
    if [ ! -z "$BAILEYS_VERSION" ]; then
        MAJOR=$(echo $BAILEYS_VERSION | cut -d'.' -f1)
        MINOR=$(echo $BAILEYS_VERSION | cut -d'.' -f2)
        
        if [ "$MAJOR" -lt 6 ] || ([ "$MAJOR" -eq 6 ] && [ "$MINOR" -lt 7 ]); then
            echo -e "   ${YELLOW}⚠️  Old version, update recommended${NC}"
            echo -e "   ${YELLOW}   Run: npm install @whiskeysockets/baileys@latest${NC}"
        fi
    fi
else
    echo -e "${RED}✗ Not installed${NC}"
    echo -e "   ${YELLOW}Run: npm install${NC}"
    exit 1
fi

echo ""
echo -e "${BLUE}📁 Checking Files...${NC}"
echo ""

# Check session folder
echo -n "📂 Session folder: "
if [ -d "session" ]; then
    echo -e "${GREEN}✓ Exists${NC}"
    
    # Check if has auth files
    if [ -d "session/auth_info" ] && [ "$(ls -A session/auth_info)" ]; then
        echo -e "   ${YELLOW}⚠️  Session exists (might need cleanup for new pairing)${NC}"
        echo -e "   ${YELLOW}   Run: rm -rf session/ if you want fresh pairing${NC}"
    else
        echo -e "   ${GREEN}✓ Clean (ready for pairing)${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  Not exists (will be created)${NC}"
fi

# Check config.js
echo -n "📝 config.js: "
if [ -f "config.js" ]; then
    echo -e "${GREEN}✓ Exists${NC}"
    
    # Check if API keys are set
    if grep -q "YOUR_GEMINI_API_KEY" config.js; then
        echo -e "   ${YELLOW}⚠️  Gemini API key not set${NC}"
    fi
    
    if grep -q "YOUR_OPENWEATHER_API_KEY" config.js; then
        echo -e "   ${YELLOW}⚠️  Weather API key not set${NC}"
    fi
else
    echo -e "${RED}✗ Not found${NC}"
    exit 1
fi

# Check main files
for file in "index.js" "pairing.js" "lib/connection.js"; do
    echo -n "📄 $file: "
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓ Exists${NC}"
    else
        echo -e "${RED}✗ Missing${NC}"
    fi
done

echo ""
echo -e "${BLUE}🌐 Checking Network...${NC}"
echo ""

# Check internet connection
echo -n "🌍 Internet: "
if ping -c 1 google.com &> /dev/null; then
    echo -e "${GREEN}✓ Connected${NC}"
else
    echo -e "${RED}✗ No connection${NC}"
    echo -e "   ${YELLOW}⚠️  Pairing requires stable internet${NC}"
fi

# Check WhatsApp servers
echo -n "📱 WhatsApp servers: "
if ping -c 1 web.whatsapp.com &> /dev/null; then
    echo -e "${GREEN}✓ Reachable${NC}"
else
    echo -e "${YELLOW}⚠️  Cannot reach${NC}"
    echo -e "   ${YELLOW}   Check firewall/VPN${NC}"
fi

echo ""
echo -e "${BLUE}💡 Pairing Tips:${NC}"
echo ""
echo "1. Make sure WhatsApp is updated to latest version"
echo "2. Logout from all linked devices first"
echo "3. Use stable internet connection"
echo "4. Input phone number correctly (62xxx or 08xxx)"
echo "5. Input pairing code within 60 seconds"
echo ""

echo -e "${BLUE}🔧 Common Solutions:${NC}"
echo ""
echo "❌ Kode tidak muncul:"
echo "   rm -rf session/ && npm start"
echo ""
echo "❌ Kode tidak bisa diinput di WA:"
echo "   • Update WhatsApp to latest version"
echo "   • Make sure number format is correct"
echo ""
echo "❌ 'Invalid code' error:"
echo "   • Input code without dashes: ABCDEFGH"
echo "   • Input within 60 seconds"
echo "   • Make sure number matches"
echo ""
echo "❌ Connection timeout:"
echo "   • Check internet connection"
echo "   • Try again with better connection"
echo ""

echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "${GREEN}Ready to start pairing!${NC}"
echo -e "${GREEN}Run: npm start${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo ""
