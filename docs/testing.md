# Testing LXReelNib 0.1.0

The app needs a desktop browser. The steps below are for contributors.

## Build and run

Use Node.js 24. The browser suite needs the Playwright package available to Node and installed desktop Google Chrome and Microsoft Edge. The release check used Node.js 24.22.3 and Playwright 1.62.1. If necessary, install the test package in a separate development environment and expose its modules through NODE_PATH. No browser download or package installation occurs during a test.

From the source root, using PowerShell:

```powershell
node build.cjs
node --test tests/core.cjs
$page = (Resolve-Path ./LXReelNib.html).Path
node tests/browser.cjs "$page" msedge
node tests/browser.cjs "$page" chrome
```

In a POSIX shell use the same first two commands and pass `"$PWD/LXReelNib.html"` as the page argument. To check an extracted release, substitute the absolute path to that HTML. To save the three UI captures, set REEL_CAPTURES to an existing, writable output folder before running the browser test. Existing en.png, action.png and zh.png in that folder will be replaced.

## Coverage

| Area | Evidence |
| --- | --- |
| Core | Time formatting, chunked file identity including an internal byte change, snapshot validation, safe CSV and Markdown serialization, language key parity and reproducible HTML with the SVG and license |
| Offline | Local file URL in isolated offline contexts. Unexpected HTTP requests and uncaught page errors fail the suite |
| First use | English with a Chinese browser locale, practice playback, keyboard and click controls, tag and note editing, search, seek, deletion and undo |
| Languages | Switch while editing, reload the saved choice, fall back on an invalid preference, keep user data unchanged |
| Real files | Generated PCM WAV files with identical names, dates and lengths but distinct samples, actual playback and re-selection from disk, invalid media alongside valid files, original bytes checked |
| Recovery | Unavailable storage, failed writes, damaged snapshots and storage cleared from outside the app. Verify session export and protection of previous data |
| Downloads | Read Markdown and CSV bytes from browser downloads. Check mixed-language data, escaping, same-name IDs, current versus batch scope and time order |
| Layout | Widths 960, 1280 and 1440 CSS pixels, long names, long notes, enlarged root text, both interface languages |

The suite uses generated signals only. It creates temporary WAV files and removes them after use. It uses no personal browser profile or live recordings.

## Timing protocol

Each method starts in a fresh context with the same 36-second test WAV. From the start, step forward a second and mark that moment, repeating 30 times. Compare a click on **Mark time** with the **M** key. Reload the HTML, reselect the original WAV, verify the position and 30 entries, download CSV and check every timestamp. The output arrays report elapsed milliseconds for marking, reopening with verification, and export with verification, in that order. Browser automation, file I/O and machine load affect these numbers. This is a functional timing check. It cannot predict human interview annotation time.

## Tested environments

| Operating system | Browser | Scope |
| --- | --- | --- |
| Windows 11, build 22631 | Microsoft Edge 159.0.4402.78 | Headless desktop, offline browser suite |
| Windows 11, build 22631 | Google Chrome 158.0.8127.108 | Headless desktop, offline browser suite |
| macOS | Desktop browsers | No hardware test performed |

An additional manual check can use a permitted local recording. Play, mark a moment, add a note, close the page, reopen the same HTML in the same profile and select the file again. Verify the restored position and note before sharing an export. A browser-specific codec failure is possible even with a valid recording. The suite does not establish screen-reader conformance, codec coverage, or real-user performance.
