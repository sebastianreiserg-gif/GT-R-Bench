# GT-R Bench

Interactive 3D model and build guide for a Superlite GT-R, as a web page and an Android app.

**How updates work.** Push a change to `main`. GitHub builds the page, opens it in a browser to check that it starts, and puts it online. The phone app looks for a newer build when you open it, downloads it, and offers to switch. If a new version fails to start three times in a row, the app goes back to the one it was installed with. The first line of the last commit message is shown in the app as what changed, so write it for the person using the app.

Pages setting: Source, GitHub Actions.

- `site/` the model and pages
- `tools/` build and start-up check (`npm ci`, `npm run build`, `npm run smoke`)
- `android/` the app shell. Only changes here need a new APK: raise `versionCode` in both `AndroidManifest.xml` and `app.json`, run `npm run build && android/make.sh`, copy the APK to `android/release/` and push.

The signing key is not in this repo. Keep it private: Android only accepts app updates signed with the same key.
