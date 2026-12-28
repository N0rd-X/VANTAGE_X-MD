# Changelog

All notable changes to **VANTAGE-X MD** are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to [Semantic Versioning](https://semver.org/).

## [0.1.2-beta] — 28-12-2026

### Added

- Shared group helpers in `helpers.js`: `requireGroup()`, `pickTarget()`, `DENY_TARGET`.
- LID based checks in groups.
- Added a group check to `delete`
- Multi-line messages: `!setwelcome` / `!setgoodbye` keep newlines (the dispatcher's `args` flattens them).
- New placeholders `@count` (member count) and `@desc` (group description), alongside `@user` and `@group`.
- `!welcome test` / `!goodbye test` preview the message with the group's real details.
- `!setwelcome reset` / `!setgoodbye reset` to restore the default message.
- Placeholder substitution is literal, so group names render correctly.

### Fixed

- Sender, owner and admin recognition still read Baileys 6 key fields; they now use Baileys 7 key fields
- In groups, a message without `participantPn` set its sender to the bot itself.
- Removed the dead, legacy `lib/isAdmin` import from `!demote`.
- `kick` and `owner/block` shared an alias. `ban` now belongs to `kick` and `block` keeps `banuser`.
- A bare `!kick` or `!warn` with no target acted on the literal user `undefined@s.whatsapp.net`.
- `app.json` is now a valid JSON.
- The default welcome no longer leaves a dangling blank line in groups with no description.

### Changed

- Upgraded Baileys to 7.3.0.
- Group permission checks are centralised. Group commands now use `requireGroup()` instead of each carrying a copy of the admin / bot-admin check.
- `getGroupContext()` was rewritten to recognise both phone-number JIDs and LIDs, and to resolve identities through group metadata.
- The bot owner now passes the group-admin gate without being a group admin. The bot must still be an admin for WhatsApp-level actions.
- `kick`, `warn` and `demote` resolve the target through group metadata and refuse to act on the bot or the owner unless the owner is the one acting.
- Welcome and goodbye can now be toggled separately.
- `services/antilink.js` passes the full message key so admin exemption works for LID senders.
- Setting a message shows a preview and enables the feature.

---

## [0.1.1-beta] — 10-11-2026

### Added

- Group metadata cached (5 min) via `cachedGroupMetadata`, refreshed on group and participant updates. Reduces rate-limit risk.
- `lib/media.js` a shared converter helper for converter commands.
- Global axios timeouts

### Fixed

- `tomp3` and `togif` now delete their "working…" message
- `nightcore`, `emix`, `toimg`: syntax error (missing comma after `weight: 'heavy'`) stopped these commands from loading.
- Resolved duplicate aliases from search, fun and download commands.
- `lib/converter.js` now requires `ffmpeg-static` instead of `@ffmpeg-installer/ffmpeg`.
- Message handler only processed `messages[0]`, dropping the rest of a batch. It now handles every message, with a try/catch per message.

### Changed

- `handlers/ownerMentions` export changed to `handleOwnerMentions`
- `readDb` caches "file missing" for its TTL instead of hitting the disk on every message.
- Raised the converter input limit to 150 MB.
- `write` text now goes into a temp file and ffmpeg is launched with `execFile` (no shell), for security.
- Converter commands now use `lib/converter.js`
- `write` auto-detects a system font because ffmpeg-static often has no fontconfig
- audio effects pass `-vn`, so quoting a video no longer breaks them
- Status broadcasts skip moderation and command parsing (they have their own listeners).

### Removed

- Removed 32 high-severity dependency advisories.

---

## [0.1.0-beta] — 28-09-2026

### Added

- `repo` command for bot repository details

### Removed

- Removed ownerGuard for owner permission checks

---

## [0.0.3-alpha] — 20-09-2026

### Added

- `lib/ytdlp.js` — optional `YT_COOKIES_FILE` env var; set it to a Netscape-format cookies export from a logged-in YouTube session for a reliable fallback when all client strategies are blocked

### Fixed

- `apk` and `settings` now get stlyled for `lib/messageStyle.js` import
- `ownerGuard` import was missing from 13 owner commands, was called without an import
- `!help <command>` returned "commands not loaded yet" for all queries — `global.commands` was never assigned in `index.js`; now set on initial load and kept in sync on hot-reload
- `!help <category>` silently routed to menu logic inside `help.js` — removed; `!menu` is the correct entry point for category browsing
- Download commands (`youtube`, `video`, `song`, `play`, `tiktok`, `facebook`, `instagram`, `x`) — `const wait` declared inside `try` made the catch block unable to edit the wait message on failure, leaving it hanging while a separate error message was sent below it; `wait` is now declared before `try`
- Download commands — error matching in catch only checked `err.message`, which for a failed `execFileAsync` call is a generic wrapper string; actual yt-dlp output lives in `err.stderr`, now included in both matching and logging
- `lib/ytdlp.js` — unrecognised yt-dlp errors were surfaced immediately instead of cycling through the remaining client strategies; all non-fatal errors now exhaust the full fallback chain before surfacing

### Changed

- `!youtube` rewritten as a YouTube **video** downloader (previously downloaded audio only); alias `ytaudio` removed, `ytvideo` added; non-YouTube URLs are rejected with a redirect to `!video`
- `!video` rewritten as a platform-agnostic video downloader; alias `ytvid` removed
- `!song` and `!play` — error handling and wait-message flow brought in line with the rest of the download suite
- `lib/ytdlp.js` — YouTube bot-detection strategy replaced; `ios` player client (patched by YouTube) removed in favour of a `tv_embedded → mweb → web_embedded → bare` fallback chain

---

## [0.0.2-alpha] — 14-09-2026

### Added

- `!hidetag` now reposts the exact replied message (text, image, video, sticker) with all members invisibly mentioned
- `encode` and `decode` now support `url` and `ascii` encoding types in addition to `base64`, `hex`, and `binary`
- `readqr` now checks for `zbarimg` at module load time and returns a human-readable install guide per platform (Termux / VPS / macOS) if the binary is missing rather than crashing
- `scripts/install-deps.js` now includes a `checkZbar()` step alongside the existing ffmpeg and yt-dlp checks
- `autoreply` database extended with type-based sub-files (`apk`, `doc`, `image`, `sticker`, `video`, `vn`, `zip`)

### Fixed

- `!readmore` produced a massive bubble with two "Read more" buttons — root cause was `'\u200E\n'.repeat(2700)` inserting 2700 real newlines into the message. Fixed to `'\u200E'.repeat(4001)` — no newlines, correct invisible character count
- `!tagall` was identical to `!hidetag` — now sends a distinct styled card with a numbered member list and the message above it
- `!hidetag` previously sent a plain text message regardless of what was replied to — now correctly reposts the replied content with hidden mentions
- `!apk` was deleting the loading message before sending the APK — now edits it in place
- `!ginfo`, `!welcome`, and `!goodbye` were styled with inline frame strings — now pull styling from `lib/messageStyle.js` via `card()` and `sc()` consistent with every other styled command

### Changed

- `encode` / `decode` syntax changed from `!encode base64 Hello` to `!encode Hello | base64` — splits on last pipe so text can contain pipe characters
- `config.js` now loads persistent settings from `database/settings.json` at startup so prefix, owner number, and owner name survive process restarts without re-running owner commands

### Removed

- `myfunc.js` and `myfunc2.js` — legacy files, handlers does the same better
- `VantageX.js` stub — no longer referenced anywhere

---

## [0.0.1-alpha] — 09-09-2026

First official alpha release of VANTAGE-X MD.

### Added

- WhatsApp Channel link propagated across the codebase
- `CHANGELOG.md`

### Fixed

- `!alive` and `!uptime` always displayed the hardcoded fallback version string — `config.version` was defined inside the module but never included in `module.exports`
- Command count displayed in `!menu` was inflated by alias entries — the commands `Map` stores one entry per alias, so the size reflected names plus all aliases rather than unique commands

### Changed

- Version string is now sourced exclusively from `package.json`; previously hardcoded independently in `config.js` and `menu.js`
- `VantageMenu.getAliveMessage()` removed — `alive.js` is the sole owner of the alive card; the method was never called
