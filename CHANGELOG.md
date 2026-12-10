# Changelog

## 0.12.0 — A clearer Soulseek workspace

- Add a Colors button with accent, background and panel color pickers, live updates, automatic text contrast, theme reset and preference-backup support.

- Make search results folder-first, grouping each source and directory into one row with file count, formats, size, availability and an explicit folder-download preview. Preserve the file view, selection, sorting, right-click actions and filters.
- Add per-transfer progress bars, estimated remaining time and peer error messages. Add on-demand queue-position refresh with bounded requests.
- Reduce transfer toolbar clutter by collecting cleanup actions in one menu and moving the CSV tools below the list. Keep existing files, transfer records and server settings untouched.
- Paginate search history at 50 rows with a persistent text filter, avoiding thousands of simultaneously mounted rows without deleting history.
- Apply hidden-source preference changes immediately and improve result controls across appearance themes.


## 0.11.1 — Larger album imports

- Increase CSV import and retained queue capacity from 500 to 1,000 albums. Keep pagination, deduplication and download concurrency limits.


## 0.11.0 — Album CSV automation

- Import up to 500 artist/album rows, preview and deduplicate them, then explicitly start or pause automatic album searching and downloading. Available in Search and Downloads.
- Require artist/album folder matching and a verified full directory listing. Choose lossless or any audio, limit concurrent album jobs, and retain a durable browser queue and batch identifiers to avoid repeat submissions.
- Reconcile uncertain submissions instead of blindly retrying. Respect hidden sources and server blocks. Searches without matches retry every 30 minutes up to three attempts; uncertain results remain for review.
- Automation requires this browser to stay open; submitted downloads continue on the server. Existing server storage and settings are not modified.
- Make the persistent progress bar wider and show received/total bytes inside its fill.


## 0.10.0 — Persistent download activity

- Show current file, source user, combined speed, weighted progress, active count and queue count in a permanent bar below the primary tabs.
- Keep the bar visible when scrolling and on the Downloads page; reuse transfer-list snapshots there to avoid duplicate polling.
- Pause background polling in hidden tabs and mark unavailable snapshots rather than displaying them as current.


## 0.9.1 — Resilient user profiles

- Keep user actions available when profile, presence or endpoint requests fail. Render successful responses independently, use bounded request timeouts, and offer retry.
- Show unknown upload-slot status accurately and discard responses after leaving a profile.


## 0.9.0 — User controls and readable profiles

- Fix dark-theme profile text and show the real free-upload-slot status.
- Add server blacklist, reversible browser message ignoring, and user-list removal to context menus across transfers, search, browse, rooms and contacts.
- Preserve files, existing transfers and unrelated server settings; validate and check concurrent configuration edits before saving blacklist changes.
- Include ignored users in preference backups.

## 0.8.1 — 2026-12-01

- Fix folder-download previews when a peer returns an empty directory listing, or the directory request fails, despite providing search results.
- Offer the matching search files as an explicitly labelled fallback; never use files from another folder or user. Keep the full directory response when available and require download confirmation.

## 0.8.0 — 2026-11-30

- Complete right-click actions on remote files, folders, directory-tree entries, transfer groups and room users. Preserve multi-selection and support the keyboard context-menu key / Shift+F10.
- Add a folder-content preview before enqueueing folder downloads, including files missing from search hits. Nothing is queued until the user confirms the selection.
- Use an explorer-style remote file pane: single-click selection, Ctrl/Shift multi-selection, double-click/Enter to open a folder or download a file, and a parent-folder button.
- Group context-menu commands with icons and separators; retain menu keyboard focus across background updates.
- Flatten only the current directory, collect descendants on explicit folder download, and paginate large file/contact lists.
- Cache completed search responses with bounded size and authenticated-session isolation. Reuse in-memory browses before loading IndexedDB; cache recent presence checks and poll quiet transfer lists less often without repainting unchanged data.
- Compact navigation, toolbars and tables, add sticky headers and replace the confusing folder-filter placeholder.
- Keep the configured per-user download destination; no custom destination override is used by file-browser downloads.

## 0.7.1 — 2026-11-17

- Remove the technical Info tab from the main System navigation. System now opens on Options.
- Keep application details and administrative controls inside Options → Advanced configuration → Info, collapsed by default.
- Redirect existing /system/info links to their new location and update settings guidance.

## 0.7.0 — 2026-11-17

- Group transfers by user and album/folder, with per-group selection, progress, retry, cancel and confirmed list clearing. Group actions cover matching files across pagination.
- Add context menus to transfers and contacts, with peer browsing, user information, contacts and an explicit private-message composer.
- Restore search filters, sorting, pagination and scroll position; retain transfer filters/collapsed groups and per-user folder-tree and file-browser state in the browser session.
- Replace the default technical Options screen with a settings form for download directories, organization, transfer limits and shared folders. Shared folders can also be managed directly on the Shares tab.
- Preserve comments, credentials and unrelated YAML keys; validate on the server and detect concurrent edits before saving form changes.
- Keep the technical editor under Advanced configuration and correct its validation race.
- Align the System toolbar item with the other utility controls.

## 0.6.0 — 2026-11-17

- Add a keyboard-accessible search result context menu for downloads, browsing the exact containing folder, saving users and viewing user information.
- Support Ctrl/Cmd multi-selection and Shift range selection in search results.
- Add numeric/text column sorting and browser-persisted, mouse/keyboard column widths to search and browse tables.
- Keep remote folders and files in side-by-side panels on desktop, with a stacked layout on narrow screens.
- Keep browsed users in session tabs, preserving their folder and file selection while switching users.
- Preserve existing download paths, backend configuration and private imported contacts.

## 0.5.0 — 2026-11-17

- Return to a classic client workflow: horizontal primary tabs, a tab per search, compact result rows and compact download/upload tables. Saved-search tools are collapsed by default; large summary cards and per-folder action panels are removed from the transfer workflow.
- Select rows or checkboxes, download a selection, double-click a result to download it, or request and enqueue a complete remote folder. Locked results remain visible and cannot be queued by selection.
- Replace transfer action dropdowns with direct Retry selected, Cancel selected, Clear selected, Clear completed, Clear queue and Clear all commands. Actions immediately refresh the table and show request errors instead of swallowing them.
- Clear completed uses the backend bulk operation. Queue/all clearing verifies removal over a longer cancellation window, reports server failures and retains transfers added after confirmation. Disk files and storage configuration are unchanged.
- Fix error reporting when closing a search tab, suppress connection errors from intentional tab teardown, and open new result tabs without waiting for a live-update event. Use one Search button and request timeouts for transfers, results and remote folder requests.
- Regression tests cover actual enqueue arguments, complete-folder requests, filtered lists, immediate clearing and visible server errors. A disposable official-backend test also verified removal of completed, failed, queued and stuck-active records without a Soulseek login or production mounts.


## 0.4.0 — 2026-11-07

- Add Clear all at the top of Downloads, independent of filters and pagination.
- Confirmation shows the full record count and warns when queued or active downloads will be cancelled. Completed and partial files and storage paths are kept.
- Clear only the confirmed snapshot, preserving downloads added later. Requests use bounded concurrency and verify removal; unresolved records are reported instead of claiming success.
- Protect the refreshed list against stale polling responses and translate the new controls in all ten languages.


## 0.3.1 — 2026-11-05

- Replace the native language dropdown with a modal containing ten explicit language buttons. The picker stays open during pointer movement and parent updates; selecting the current language closes it without reloading.
- Stop the Search page from focusing its input during every render. Initial focus happens on mount; live search updates no longer steal focus from language selection or other controls.
- Add regression coverage for pointer movement, parent refreshes, live search updates, persisted selection and no-op selection.


## 0.3.0 — 2026-11-05

- Language selector on the sidebar and sign-in screen, with ten bundled catalogs: English, Simplified Mandarin Chinese, Hindi, Spanish, Arabic, French, Bengali, Brazilian Portuguese, Indonesian and Urdu.
- More than 330 interface messages localized across navigation, search, transfers, contacts, appearance, backups and system controls. User content and backend protocol values are preserved.
- Browser-local language persistence, locale-aware number/date display, right-to-left direction for Arabic and Urdu, and language preference backup/restore compatible with older backups.
- Translation catalogs are local assets, with English fallback for future messages and no translation service contacted at runtime. Initial machine-assisted translations include a Brazilian Portuguese terminology pass; community corrections are welcome.


## 0.2.0 — 2026-11-05

- Optional repeating saved searches: every 30 minutes, one hour or three hours, while the app is open and connected. Manual mode remains the default. In-app alerts link to completed results; no automatic downloads.
- Browser-local scheduling uses a cross-tab lease, records attempts before requests, applies request timeouts, and backs off after failures.
- Preferences backup and import: contacts, notes, saved searches, hidden sources, appearance and filter defaults. Imports are validated before writing, merge contacts and searches, retain existing notes and start newly imported searches in manual mode. Tokens, passwords and server configuration are excluded.
- Search result filters support quoted phrases and exclusions, for example `islossless "deluxe edition" -"live at"`.
- Minimum quality filters reject files with unknown required metadata. A minimum-files filter now clears both public and locked result counts correctly.
- Transfer usernames open profiles; a Browse files shortcut opens the peer's shared library from uploads or downloads.
- Network errors retain their original error instead of being masked by a missing response object.
- CI now runs the entire frontend test suite.

### Community requests consulted

- [Wishlist #957](https://github.com/slskd/slskd/issues/957) and [wishlist / user list #1611](https://github.com/slskd/slskd/issues/1611). This frontend implements browser-session scheduling; it is not an always-on server scheduler.
- [Upload hyperlinks #1652](https://github.com/slskd/slskd/issues/1652): implemented profile and peer-library shortcuts. Opening a specific shared folder directly is not included.

## 0.1.0

Initial public release: English UI, independent logo, four palettes, self-hosted fonts, contact browsing and notes, saved searches and filter defaults, source tools, and transfer filtering and pagination.

Requires the unmodified official slskd 0.26.2 backend. No personal contacts, credentials, media library or downloaded files are included.
