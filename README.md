# Linux Prep — Linux SysAdmin Learning & Interview Practice

**A phone-first study app for Linux system administration: 21 topics, 85 lessons, 188 commands, 210 interview questions and 210 MCQs — with progress that survives a reload.**

Built for fresher/junior sysadmin interview prep. Works offline, asks for no permissions, collects no data, and never calls a network API.

![Topics screen](screenshots/01-topics.png)

## What is inside

| Section | Count |
| --- | --- |
| Topics | 21 |
| Lessons (definition + breakdown + worked example + Hinglish hint) | 85 |
| Commands (what it does, real example, when to use it) | 188 |
| Interview Q&A (answers written for the interview, not the man page) | 210 |
| MCQs (4 options, exactly one correct, one-line explanation) | 210 |

Topics: Linux Basics · Filesystem Hierarchy · Files & Directories · File Permissions & ACLs · Users & Groups · Storage & LVM · RAID · Networking · Processes & Jobs · systemd & Services · Package Management · Firewall · SSH · DNS · DHCP · Cron & Scheduling · Shell Scripting · Logs · Monitoring & Performance · Security & Hardening · Backup & Recovery.

## Features

- **Three tabs per topic** — Learn, Q&A, MCQ.
- **Learn**: a plain definition, a colour-coded breakdown where a visual helps (the `chmod 640` → owner/group/others pattern), a real command with its output, and a short Hinglish explanation box.
- **Q&A**: one interview question at a time, level chip, bookmark, and a Listen button that reads question and answer in Indian English.
- **MCQ**: one question at a time with a progress bar; on answering, the correct option is marked green, a wrong pick turns red, and a one-line explanation appears.
- **Practice**: a mixed quiz across all topics or one topic, 10/20/50 questions, score at the end.
- **Saved**: bookmark any lesson, question or MCQ.
- **Search**: across all 588 items (lessons, commands, Q&A, MCQs).
- **Progress**: answered count, accuracy, per-topic bars, and a continue-learning card on the home screen. Stored in `localStorage`, survives reload.
- **Dark and light** theme, phone-first layout, works offline through a service worker.

## Screens

| Learn | Q&A | MCQ answered |
| --- | --- | --- |
| ![Learn](screenshots/02-learn.png) | ![Q&A](screenshots/03-qa.png) | ![MCQ](screenshots/04-mcq.png) |

| Practice | Progress | Search |
| --- | --- | --- |
| ![Practice](screenshots/05-practice.png) | ![Progress](screenshots/06-progress.png) | ![Search](screenshots/07-search.png) |

Dark theme: ![Dark](screenshots/08-dark.png)

## Download the Android app

**[linux-prep-1.0.1.apk](https://github.com/AKASH991833/linux-sysadmin-prep-app/releases/download/v1.0.1/linux-prep-1.0.1.apk)** (269 KB) - open the link on the phone, download, and tap the file to install. Android may ask you to allow installs from this source; the app itself requests **no permissions at all** (the manifest has no `uses-permission` entries, not even INTERNET), so it cannot send anything anywhere.

- Package `com.akash.linuxprep`, version 1.0.1 (versionCode 2)
- minSdk 21 (Android 5.0 and newer), targetSdk 33
- Signed with a release keystore; APK signature schemes v1, v2 and v3 all verify
- Runs the same offline build as the web app: the whole site is bundled in the APK and served to the WebView from a local secure origin, so progress is saved on the device

Build it yourself with `android/build.sh` (aapt2 -> javac -> d8 -> zipalign -> apksigner, no Gradle). It needs `ANDROID_BT` (build-tools), `ANDROID_JAR` (platform android.jar) and `KS_PATH`/`KS_PASS` for a keystore.

## Live app

Open the GitHub Pages link at the top of this repository on a phone and add it to the home screen; it then runs full screen and offline.

## Run locally

```bash
# any static server works, because there is no build step at runtime
python3 -m http.server 8080
# then open http://localhost:8080
```

## Content pipeline

Content lives as one JSON file per topic in `content/`, and `tools/build-data.js` validates it (exactly four options, answer index in range, no duplicate options or questions) and bundles it into `js/data.js`, which the app loads as a plain script so it also works from `file://` inside the Android app.

```bash
node tools/build-data.js     # validate + bundle
node tools/test-ui.js        # scripted headless-Chrome smoke test (needs a local server on :8765)
```

## Tests

`tools/test-ui.js` drives the real app in headless Chrome and checks the home list, the learn breakdown, bookmark persistence, MCQ correct-answer marking and explanation, progress surviving a reload, the practice flow, the progress page, the saved list, search results, the dark-mode toggle, and that all 21 topics render in all three tabs. Result: 22/22 pass, zero JS errors.

## Answer key

Options are shuffled once at build time with a fixed seed, and each question's correct answer is placed in the least-used position, so the key comes out balanced: A 53, B 52, C 53, D 52 out of 210. `tools/build-data.js` refuses to publish if any position drifts outside 20% of an even split, or if the correct option is the strictly longest string more than 33% of the time (it is 30%, median length gap 3 characters). `tools/check-distribution.js` prints the numbers.

Saved answers from 1.0.0 are cleared on upgrade, because reordering options would point old taps at the wrong answer. Bookmarks and the theme carry over.

## Stack

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies, no analytics. Content is authored as JSON and bundled by a small Node script.

## Notes

- Every command in the app is a real Linux command; flags and file paths are standard ones.
- MCQ answers are single-defence questions: one option is correct and the explanation says why.
- The app is English UI with Hinglish explanations, because that is how the topics are explained in class.
