#!/bin/bash
# Builds android/GT-R_Bench.apk from dist/ (run `npm run build` first).
# The signing key is not in the repo: put key.jks and key.pass here from your GT-R_Bench_project.zip.
# A different key cannot update the installed app. Needs: apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java, and a JDK.
set -e; cd "$(dirname "$0")"; J=/usr/share/java/com.android.android-23.jar; [ -f key.jks ] || { echo 'key.jks is missing'; exit 1; }; rm -rf out assets; mkdir -p assets; cp ../dist/index.html ../dist/version.json assets/; mkdir -p out/c out/s out/gen
aapt package -f -M AndroidManifest.xml -S res -A assets -I $J -J out/gen -F out/u.apk
javac -nowarn -source 8 -target 8 -bootclasspath $J -d out/s stub/android/webkit/*.java
javac -nowarn -source 8 -target 8 -bootclasspath $J -cp out/s -d out/c $(find src -name '*.java')
dalvik-exchange --dex --min-sdk-version=29 --output=out/classes.dex out/c
(cd out && aapt add u.apk classes.dex >/dev/null); zipalign -f -p 4 out/u.apk out/a.apk
apksigner sign --ks key.jks --ks-pass file:key.pass --min-sdk-version 29 --v2-signing-enabled true --v3-signing-enabled true --out GT-R_Bench.apk out/a.apk
apksigner verify --verbose --min-sdk-version 29 GT-R_Bench.apk | head -6; aapt dump badging GT-R_Bench.apk | head -12; ls -la GT-R_Bench.apk
