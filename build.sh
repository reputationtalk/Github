#!/bin/bash

# Spotify Premium A+ Build Script
# Builds Chrome extension ZIP and Android APK

set -e

echo "🎵 Spotify Premium A+ v6.0.0 Build Script"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if in correct directory
if [ ! -f "README.md" ]; then
    echo "❌ Error: README.md not found. Please run from project root."
    exit 1
fi

# Create dist directory
mkdir -p dist

echo -e "${BLUE}📦 Building Chrome Extension...${NC}"

# Create Chrome extension ZIP
cd chrome-extension
zip -r ../dist/spotify-premium-a-plus-chrome-v6.0.0.zip . \
    -x "*.DS_Store" "*.git*" "node_modules/*" \
    --exclude=".git" --exclude=".gitignore"
cd ..

echo -e "${GREEN}✅ Chrome extension built: dist/spotify-premium-a-plus-chrome-v6.0.0.zip${NC}"
echo ""

echo -e "${BLUE}📱 Building Android APK...${NC}"

# Check if Android SDK is available
if ! command -v android &> /dev/null && [ -z "$ANDROID_HOME" ]; then
    echo -e "${YELLOW}⚠️  Android SDK not found. Install Android Studio or set ANDROID_HOME.${NC}"
    echo "📚 Build Android manually with: ./gradlew assembleRelease"
else
    cd android
    if command -v gradlew &> /dev/null || [ -f "gradlew" ]; then
        ./gradlew assembleRelease
        cp app/build/outputs/apk/release/*.apk ../dist/ 2>/dev/null || true
        echo -e "${GREEN}✅ Android APK built${NC}"
    else
        echo -e "${YELLOW}⚠️  Gradle wrapper not found. Run in Android Studio or setup Gradle.${NC}"
    fi
    cd ..
fi

echo ""
echo -e "${GREEN}🎉 Build complete!${NC}"
echo ""
echo "📁 Distribution files:"
ls -lh dist/
echo ""
echo "📋 Next steps:"
echo ""
echo "Chrome Extension:"
echo "  1. Extract: unzip dist/spotify-premium-a-plus-chrome-v6.0.0.zip"
echo "  2. Go to: chrome://extensions"
echo "  3. Enable Developer Mode"
echo "  4. Click 'Load unpacked' and select the folder"
echo ""
echo "Android App:"
echo "  1. Transfer APK to Android device"
echo "  2. Install APK (allow unknown sources)"
echo "  3. Or upload to Google Play Store"
echo ""
echo "Get Spotify API credentials:"
echo "  1. Visit: https://developer.spotify.com/dashboard"
echo "  2. Create an app"
echo "  3. Copy Client ID and Redirect URI"
echo ""
echo "Enjoy! 🎵✨"
