# Android app

A thin native shell around the web app: the built files travel inside the APK, so it works
offline from the first launch and needs no server.

## Build

    bash android/build.sh

Linux or WSL only; the required packages are listed at the top of `build.sh`.

On Windows, `node_modules` installed by Windows does not run inside WSL, so build in two steps:

    npm run build:android                  # PowerShell
    SKIP_WEB=1 bash android/build.sh       # WSL

## Signing key: back it up

`android/keystore/` is ignored by git because the repository is public. Keep a private copy
of it. An update signed with another key cannot be installed over the app, and
uninstalling the app erases its data (export a backup first).

## Release a new version

1. Raise `VERSION_CODE` (and `VERSION_NAME`) in `build.sh`.
2. Build, send the APK to the phone and open it. It installs over the old one and keeps the data.

## Manual tests on the phone

1. Install, then turn on airplane mode.
2. Register values, fill in a record (check the date pickers), sign, finalize.
3. Generate the PDF, save it and share it by WhatsApp.
4. Export a backup, save and share it, then import it.
5. Use the Android back button to move between screens.
6. Install the APK again over the app: the data must still be there.
