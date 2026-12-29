# LXReelNib

**0.1.1**  In the offline page, press **Alt + /** to find a button or field. Enter moves focus without activating it. Esc returns to your work. Keyboard focus is easier to see and the page respects reduced motion.


[English](README.md) · [Simplified Chinese](README.zh-CN.md)

Mark moments in a local recording, add short notes, then jump back or export the bookmarks. LXReelNib 0.1.1 runs offline in a single desktop browser tab.

![The English audio notebook with the practice waveform, bookmarks and editor](docs/preview.png)

## Open the app

1. Save **LXReelNib.html** to a permanent folder. If you have **LXReelNib-Source.zip**, extract it first and open the folder inside.
2. Double-click **LXReelNib.html**. If it opens as text, use **Open with** and choose a current desktop Chrome or Edge browser. No installer, server, sign-in or command line is needed.
3. English is the default. The two buttons at the top switch between English and Simplified Chinese. Your last choice is remembered when browser storage works.

Windows Chrome and Edge have been tested. Desktop macOS is a target, with no Mac hardware test for this version.

## Try a bookmark

Play the quiet practice pulses, or choose **Open audio** and select one or more files you are allowed to use. You can also drop files onto the page. Try a WAV file if a format fails.

- Press **M** or click **Mark time**. The time is captured immediately, even during playback. Fill in the tag and note below the player now or later. Edits save as you type.
- Click a bookmark to seek and edit it. Use the search field to find a time, tag or phrase. The bin removes the selected bookmark. **Undo deletion** restores the most recent removal for that recording in this tab.
- Outside text and selection fields, **K** toggles playback and the left and right arrows move one second. The circular arrows move five seconds. Drag the waveform or time ruler to seek.
- Use **Recordings** to switch files. Choose **Export** and select the current recording or all open files. The batch option skips the practice track and files without bookmarks. Search filters do not limit exports.

Markdown is for reading. CSV is UTF-8 with a byte order mark. Import columns as text. Cells that could start spreadsheet formulas receive a leading apostrophe. Both formats include file names, recording IDs and timestamps. Check the contents before sharing.

## Resume and protect your notes

Keep the HTML in the same location and use the same browser profile. Reopen the original audio through **Open audio**. LXReelNib remembers the playback position and bookmarks by file contents. Renaming an identical file keeps its notes. Changing its bytes, even metadata, gives it a new identity. Two different files with the same name stay separate.

The page reads the full file in chunks for identification. Large files can take longer. For recordings over 10 minutes or 32 MiB, or when a waveform cannot be decoded, use the time ruler. Playback format support depends on the browser.

Audio stays in the session. The page stores notes, positions, recording identifiers and the language preference in this browser without encryption. It has no network service, transcription, sync or account. Use one tab per recording. If storage is blocked, full, damaged or changed elsewhere, export the affected notes before leaving. Clearing site data, moving the HTML, switching profiles or private browsing can make saved notes unavailable.

Exports are readable copies. This version cannot import them. Before an upgrade, export your notes and keep the previous HTML as a backup. To revert, restore the earlier HTML to its original location.

## Source

Run `node build.cjs` with Node.js 24 to rebuild the page from `src/`, `icon.svg` and `LICENSE`. The build has no package dependencies. See [testing](docs/testing.md), [release notes](CHANGELOG.md), [rights](RIGHTS.md) and the [MIT license](LICENSE).
