#!/usr/bin/env bash
# Builds the Linux Prep APK without Gradle: aapt2 -> javac -> d8 -> zipalign -> apksigner.
# Requirements: JDK 11+, Android build-tools 34, Android platform (android.jar).
#   ANDROID_BT  path to build-tools (contains aapt2, d8, zipalign, apksigner)
#   ANDROID_JAR path to android.jar
#   KS_PATH / KS_PASS / KS_ALIAS  release keystore (kept outside the repo)
set -euo pipefail
cd "$(dirname "$0")"

: "${ANDROID_BT:?set ANDROID_BT to the build-tools directory}"
: "${ANDROID_JAR:?set ANDROID_JAR to android.jar}"
: "${KS_PATH:?set KS_PATH to the release keystore}"
: "${KS_PASS:?set KS_PASS}"
: "${KS_ALIAS:=linuxprep}"

VERSION="${VERSION:-1.0.0}"
OUT="build"
rm -rf "$OUT" gen dexout res.zip
mkdir -p "$OUT" gen

echo "1/6 aapt2 compile resources"
"$ANDROID_BT/aapt2" compile --dir res -o res.zip

echo "2/6 aapt2 link (manifest + resources + assets)"
"$ANDROID_BT/aapt2" link -o "$OUT/base.apk" \
  -I "$ANDROID_JAR" \
  --manifest AndroidManifest.xml \
  -R res.zip \
  --java gen \
  --min-sdk-version 21 --target-sdk-version 33 \
  -A assets \
  --auto-add-overlay

echo "3/6 javac"
javac -source 8 -target 8 -nowarn -bootclasspath "$ANDROID_JAR" -classpath "$ANDROID_JAR" \
  -d "$OUT/classes" $(find java gen -name '*.java')

echo "4/6 d8 dex"
"$ANDROID_BT/d8" --lib "$ANDROID_JAR" --min-api 21 --output "$OUT" \
  $(find "$OUT/classes" -name '*.class')

echo "5/6 add dex + zipalign"
(cd "$OUT" && zip -q base.apk classes.dex)
"$ANDROID_BT/zipalign" -f -p 4 "$OUT/base.apk" "$OUT/aligned.apk"

echo "6/6 apksigner"
"$ANDROID_BT/apksigner" sign \
  --ks "$KS_PATH" --ks-pass "pass:$KS_PASS" --ks-key-alias "$KS_ALIAS" \
  --min-sdk-version 21 \
  --out "linux-prep-$VERSION.apk" "$OUT/aligned.apk"

"$ANDROID_BT/apksigner" verify --print-certs "linux-prep-$VERSION.apk"
ls -lh "linux-prep-$VERSION.apk"
echo "built: $(pwd)/linux-prep-$VERSION.apk"
