# Ficheiro do Produtor

A mobile app to record the spraying of citrus orchards and turn each record into the same sheet that used to be filled in on paper. It works without internet, so it can be used in the field.

The interface and the PDF are in Brazilian Portuguese. Code, comments and documentation are in English.

## Features

- **Saved values:** register producers, properties, crops and operators once, and set defaults.
- **Spray records:** period, sprayer activation, pests and diseases, and up to 10 applied products.
- **Optional fields:** plots, area, spray volume, flow rate, speed, prescription number and notes.
- **Drafts:** every change is saved as you type. Finalizing checks the required fields.
- **PDF:** an A4 landscape copy of the paper form, to save or share.
- **Signatures:** two optional signatures drawn on screen. They are not certified digital signatures.
- **Backup:** export everything to one file and import it on another device.

The app never calculates or suggests a dosage.

## Your data

Everything stays on the device. There is no server, account or analytics, and data only leaves when you share or export it.

Uninstalling the Android app erases its data, so export a backup first.

## Tech stack

| Concern | Tool |
|---|---|
| Interface | React, TypeScript (strict), Vite |
| Local storage | IndexedDB with Dexie |
| PDF | pdfmake, generated on the device |
| Offline on the web | vite-plugin-pwa |
| Android | Native WebView shell, built without Gradle |
| Tests | Vitest, React Testing Library, fake-indexeddb |

## Getting started

You need Node.js and npm.

```bash
git clone https://github.com/BraceroInSabot/Application-Map-File.git
cd Application-Map-File
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm test` | Runs the tests |
| `npm run build` | Checks types and builds the web app (PWA) |
| `npm run preview` | Serves the web build locally |
| `npm run build:android` | Builds the web files that go inside the APK |

## Building the Android app

The APK needs Android 7 or later. The build script runs on Linux or WSL.

Install the tools once (Ubuntu):

```bash
sudo apt update
sudo apt install android-sdk-platform-23 aapt apksigner zipalign dalvik-exchange openjdk-21-jdk-headless zip
```

On Linux:

```bash
bash android/build.sh
```

On Windows, build the web files in PowerShell and the APK in WSL:

```powershell
npm run build:android
wsl SKIP_WEB=1 bash android/build.sh
```

The APK is written to `android/build/`.

### Signing key

`android/keystore/` is not part of the repository. The script creates a new key if it finds none, but an APK signed with a different key cannot update an installed app. Keep a private backup of the folder.

### Releasing a new version

1. Raise `VERSION_CODE` and `VERSION_NAME` in `android/build.sh`.
2. Build the APK with the same signing key.
3. Install it over the previous version. The data is kept.

## iPhone

There is no iOS app. On iPhone, use the web version: publish the output of `npm run build` over HTTPS and add it to the home screen.

## Project structure

```
src/
  domain/          Entities, validation and rules (pure TypeScript)
  application/     Use cases
  infrastructure/  Database, PDF, sharing and Android file access
  ui/              React screens and components
android/           Android shell and build script
docs/              Requirements and user stories
```

Project conventions and the change log are in [CLAUDE.md](CLAUDE.md).
