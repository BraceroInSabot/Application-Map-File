#!/usr/bin/env bash
# Builds the Android app (APK) without Gradle. Run from any folder:  bash android/build.sh
# Needs Linux or WSL with: apt install android-sdk-platform-23 aapt apksigner zipalign dalvik-exchange openjdk-21-jdk-headless zip
set -euo pipefail

# Raise VERSION_CODE on every release, or the phone will not treat it as an update.
VERSION_CODE=2
VERSION_NAME=1.0.1

ANDROID_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(dirname "$ANDROID_DIR")"
BUILD="$ANDROID_DIR/build"
ANDROID_JAR="${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"
KEYSTORE_DIR="$ANDROID_DIR/keystore"
KEYSTORE="$KEYSTORE_DIR/ficheiro-do-produtor.jks"
PASSWORD_FILE="$KEYSTORE_DIR/password.txt"
APK="$BUILD/ficheiro-do-produtor-$VERSION_NAME.apk"

if [ "${SKIP_WEB:-0}" != 1 ]; then
  (cd "$ROOT" && npm run build:android)
fi
test -f "$BUILD/assets/web/index.html"

# The same key must sign every release, or an update cannot be installed over the app.
if [ ! -f "$KEYSTORE" ]; then
  echo "WARNING: no signing key found, creating a new one. Phones with an app signed by"
  echo "another key must uninstall it first, which erases its data."
  mkdir -p "$KEYSTORE_DIR"
  head -c 24 /dev/urandom | base64 | tr -d '/+=' > "$PASSWORD_FILE"
  keytool -genkeypair -keystore "$KEYSTORE" -storepass:file "$PASSWORD_FILE" \
    -keypass:file "$PASSWORD_FILE" -alias ficheiro -keyalg RSA -keysize 3072 \
    -validity 10000 -dname "CN=Ficheiro do Produtor"
fi

# Only generated folders inside android/build are removed.
for generated in classes res gen dex; do
  rm -rf "${BUILD:?}/$generated"
done
rm -f "${BUILD:?}"/*.apk
mkdir -p "$BUILD/classes" "$BUILD/res/mipmap-xxxhdpi" "$BUILD/gen" "$BUILD/dex"
cp -r "$ANDROID_DIR/res/." "$BUILD/res/"
cp "$ROOT/public/icon-512.png" "$BUILD/res/mipmap-xxxhdpi/ic_launcher.png"

aapt package -f -M "$ANDROID_DIR/AndroidManifest.xml" -S "$BUILD/res" \
  -A "$BUILD/assets" -I "$ANDROID_JAR" -J "$BUILD/gen" -F "$BUILD/unsigned.apk" \
  --version-code "$VERSION_CODE" --version-name "$VERSION_NAME"

# Java 8 class files are the newest that dalvik-exchange reads.
# Read the list line by line: the project path may contain spaces.
mapfile -t SOURCES < <(find "$ANDROID_DIR/src" "$BUILD/gen" -name '*.java')
javac -nowarn -source 8 -target 8 -bootclasspath "$ANDROID_JAR" -d "$BUILD/classes" "${SOURCES[@]}"
dalvik-exchange --dex --output="$BUILD/dex/classes.dex" "$BUILD/classes"
(cd "$BUILD/dex" && zip -q "$BUILD/unsigned.apk" classes.dex)

zipalign -f 4 "$BUILD/unsigned.apk" "$BUILD/aligned.apk"
apksigner sign --ks "$KEYSTORE" --ks-key-alias ficheiro \
  --ks-pass "file:$PASSWORD_FILE" --out "$APK" "$BUILD/aligned.apk"
apksigner verify "$APK"
rm -f "${BUILD:?}/unsigned.apk" "${BUILD:?}/aligned.apk" "${APK:?}.idsig"

echo "Built $APK"
