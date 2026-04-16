#!/bin/bash
# VALION STRATEGY — Flutter Mobile Runner
# Run from project root: bash valion_mobile/run.sh
# Or from valion_mobile/: bash run.sh

set -e

# ── Environment ───────────────────────────────────────────────────────────────
export JAVA_HOME=/snap/android-studio/209/jbr
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$HOME/snap/flutter/common/flutter/bin:$PATH

# ── Navigate to Flutter project root ─────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "📱 VALION STRATEGY — Flutter Mobile"
echo "📂 Working directory: $(pwd)"
echo ""

# ── Detect host IP for physical device ───────────────────────────────────────
HOST_IP=$(ip route get 1 2>/dev/null | awk '{print $7; exit}' || hostname -I 2>/dev/null | awk '{print $1}')
DEFAULT_API_HOST="http://${HOST_IP}:8000"
DEFAULT_WEB_HOST="http://${HOST_IP}:3001"
API_HOST="${API_HOST:-$DEFAULT_API_HOST}"
WEB_HOST="${WEB_HOST:-$DEFAULT_WEB_HOST}"

echo "🌐 API Host: $API_HOST"
echo "🌐 WEB Host: $WEB_HOST"
echo ""

# ── Get dependencies ──────────────────────────────────────────────────────────
flutter pub get

# ── List devices ─────────────────────────────────────────────────────────────
echo ""
echo "📱 Connected devices:"
flutter devices
echo ""

# ── Check for physical device ─────────────────────────────────────────────────
DEVICE="${FLUTTER_DEVICE:-RFCW11LB8MY}"

# Check if device is connected
if flutter devices 2>/dev/null | grep -q "$DEVICE"; then
  echo "✅ Device $DEVICE found"
  echo "🚀 Running on device: $DEVICE"
  echo "   API URL: $API_HOST"
  echo "   Web URL: $WEB_HOST"
  echo ""

  flutter run \
    -d "$DEVICE" \
    --dart-define=API_HOST="$API_HOST" \
    --dart-define=WEB_HOST="$WEB_HOST" \
    2>&1

elif flutter devices 2>/dev/null | grep -q "android"; then
  # Any Android device
  echo "📱 Running on first available Android device..."
  flutter run \
    -d android \
    --dart-define=API_HOST="$API_HOST" \
    --dart-define=WEB_HOST="$WEB_HOST" \
    2>&1

else
  echo "⚠️  No Android device found. VALION mobile runs on Android or iOS devices only."
  echo ""
  echo "Options:"
  echo "  1. Connect your Android phone via USB and enable USB debugging"
  echo "  2. Start an Android emulator"
  echo "  3. Build an APK and install manually:"
  echo "     flutter build apk --dart-define=API_HOST=$API_HOST --dart-define=WEB_HOST=$WEB_HOST"
  echo "     adb install build/app/outputs/flutter-apk/app-release.apk"
  echo ""
  echo "If you need desktop testing, note that the current WebView implementation is mobile-only."
  exit 1
fi
