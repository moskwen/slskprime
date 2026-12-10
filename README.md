# slskprime

<p align="center"><img src="slskprime-logo.svg" alt="slskprime" width="520"></p>

<p align="center"><strong>Your music hunt, refined.</strong><br>A compact, customizable web interface for the Soulseek network.</p>

<p align="center">
  <a href="https://github.com/moskwen/slskprime/releases"><img src="https://img.shields.io/github/v/release/moskwen/slskprime?color=75d8b7&amp;label=release" alt="Latest release"></a>
  <a href="https://github.com/moskwen/slskprime/actions/workflows/ci.yml"><img src="https://github.com/moskwen/slskprime/actions/workflows/ci.yml/badge.svg" alt="Build and test"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPLv3%20%2B%20Additional%20Terms-8899aa" alt="AGPLv3 with Additional Terms"></a>
</p>

<p align="center"><a href="https://github.com/moskwen/slskprime/releases/latest"><strong>Download</strong></a> · <a href="#existing-installation">Install on your server</a> · <a href="#new-docker-compose-installation">Docker Compose</a> · <a href="https://github.com/moskwen/slskprime/issues">Feedback &amp; ideas</a></p>

Find a rare album. Browse a collector's shared files. Keep your favorite sources close. slskprime uses a classic client workflow: horizontal tabs, a tab for each search, compact file tables and direct selection, download and queue commands. Themes and saved-search tools stay available without dominating the workflow.

Created and maintained by [Hernani Moskwen (@moskwen)](https://github.com/moskwen), with AI-assisted development.

This is a modified version of slskd. It is not maintained by, endorsed by, or affiliated with the slskd project or its author(s).

slskprime is an independent frontend based on the slskd 0.26.2 web interface. It works with a separately installed, unmodified official backend. It does not implement a Soulseek network client or redistribute a modified backend.

## Features

- Folder-first search results with source comparison and a file-view switch.
- Per-file progress, estimated time remaining, error reasons and queue-position refresh.


| Area | What you get |
| --- | --- |
| **Make it yours** | Jade, Midnight, Plum and Paper themes; three text sizes; locally hosted Inter, Manrope and IBM Plex Sans, plus your system font. |
| **Find better sources** | Quality shortcuts, exact phrase includes/excludes, saved filter defaults, available-slot filtering and source ranking. |
| **Keep your people close** | Contact list, presence checks, side-by-side folder browsing with user session tabs, personal notes and contact export. |
| **Download with less friction** | Sortable, resizable result tables; Ctrl/Shift selection; right-click actions; double-click download; and full remote-folder downloads. |
| **Stay organized** | Optional repeating wishlist searches with result alerts, hidden sources, status tabs, user/album transfer groups, pagination and direct queue controls. |
| **Run it yourself** | Prebuilt frontend download, checksummed installer with backup, and Docker Compose for a new installation. |

Open **System → Options** for the settings form. Download folders, per-user organization and transfer limits have regular fields. Open **System → Shares** to add or remove shared folders and inspect/rescan indexed files. Paths must be available to the backend (inside its container when using Docker); adding a share does not create a Docker mount. Save explicitly to apply a change. Existing files are not moved. The YAML editor and technical application information remain under **Options → Advanced configuration**.

Right-click search results, remote files and folders, directory-tree entries, transfers/groups, contacts or room users for contextual actions. Folder downloads first show their contents for review; files are queued only after confirmation. Double-click a folder to open it or a file to download it. Ctrl/Shift multi-selection and Shift+F10 are supported. A private message is only sent after you enter text and click **Send**. Filters, sort order, expanded groups and scroll positions are retained in this browser session.

Use the **Language** selector in the top toolbar or on the sign-in screen. Ten languages are included: English, Simplified Mandarin Chinese, Hindi, Spanish, Arabic, French, Bengali, Brazilian Portuguese, Indonesian and Urdu. English is the default. The choice is saved in this browser and changing it reloads the frontend; server transfers keep running. Arabic and Urdu set right-to-left text direction. Preferences backups include the selected language.

Translation catalogs are bundled locally and use no translation service at runtime. Initial translations are machine-assisted, with a Brazilian Portuguese terminology pass; corrections are welcome. Usernames, filenames, search expressions, YAML, logs and backend-origin error messages retain their original content. Fonts are bundled with the app; no font service is contacted while you use it.

Contacts, notes, searches and preferences are browser-local. Use **Backup** to export them as JSON and merge them into another browser. No passwords or login tokens are exported. Newly imported searches start in manual mode.

Saved searches can repeat every 30 minutes, one hour or three hours while the app is open, logged in and connected. Browser sleep or background throttling may delay searches; they do not run after the app closes. A browser-local lease coordinates tabs, and failed attempts wait for the configured interval. An in-app alert links to results. Downloads and source replacement stay manual. No personal contacts are included in the repository or releases.

## Album CSV automation

Open **Search** or **Downloads → Import albums from CSV**. Use a CSV with **artist,album** headers (Portuguese aliases, quoted values, semicolon and tab separators are supported). Preview the rows, add them to the import queue, choose audio quality and 1–3 concurrent album jobs, then explicitly start automatic downloads.

The browser must remain open. Jobs persist locally across reloads; already submitted downloads continue on the server. Artist and album must both match the folder path, and the complete directory must be returned before files are queued. No match triggers another search after 30 minutes, up to three attempts. Uncertain matches or submissions require review. The queue history and durable batch identifiers prevent repeat submissions; existing files listed in Downloads are checked too. This is not a full on-disk music-library scanner. Pause stops new submissions and does not cancel existing transfers. Your configured download destinations are preserved.

## Choose your installation

| Your setup | Start here |
| --- | --- |
| You already run slskd | [Install the frontend](#existing-installation). Keep your existing backend, account, downloads and mounts. |
| You are starting fresh | [Use Docker Compose](#new-docker-compose-installation). Set your own paths and credentials. |
| You want to change the code | [Build and test locally](#build-and-test). Contributions and reproducible bug reports are welcome. |

## Existing installation

Download the prebuilt UI and checksum from [Releases](https://github.com/moskwen/slskprime/releases). If your backend already serves a custom UI directory, clone this repository and run:

```sh
sh scripts/install-ui.sh /absolute/path/to/existing/ui-directory v0.12.0
```

The installer verifies the checksum, backs up the UI directory and installs without deleting existing files. It preserves local installation contacts. It does not touch the container, credentials, downloads or shares. No restart is needed when the content path is unchanged.

For a first-time switch, extract the release into an empty `ui-slskprime` directory inside your application data directory. With application data mounted at `/app` in the official container, merge this into your existing YAML and restart once:

```yaml
web:
  content_path: ../app/ui-slskprime
```

Keep your authentication settings. Do not start another backend with the same Soulseek account. Roll back by restoring the UI backup or previous content path. Downloads are not migrated or deleted.

## New Docker Compose installation

Compose builds a one-shot frontend exporter, then starts the official, unmodified backend separately. The exporter exits after copying the UI into a volume. No modified backend image is published by this project.

```sh
git clone https://github.com/moskwen/slskprime.git
cd slskprime
git checkout v0.12.0
cp .env.example .env
mkdir -p appdata downloads/complete downloads/incomplete
```

Edit `.env`: set your web username, a strong web password, and your verified absolute `MEDIA_PATH`. Set `PUID` and `PGID` to your host user IDs. The created folders must be writable by that user. For LAN access, set `WEB_BIND_ADDRESS` to your server's LAN address; the default is localhost.

```sh
docker compose up -d --build
```

Open `http://YOUR_BIND_ADDRESS:5030`. Add your Soulseek credentials through **System → Options → Edit** in the private YAML:

```yaml
soulseek:
  username: your-soulseek-username
  password: your-soulseek-password
```

The web login and Soulseek account are separate. To share your mounted media directory, add the following to your private configuration and request a share scan:

```yaml
shares:
  directories:
    - '[MEDIA]/media'
```

Verify the directory contents before sharing them. Media is mounted read-only; completed and incomplete downloads use separate writable directories.

## Build and test

Requires Node.js 24 and pnpm 11.25.0. Docker uses the same toolchain.

```sh
cd web
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm install --frozen-lockfile --ignore-scripts
pnpm exec semantic-ui-css-patch
CI=true pnpm exec craco test --watchAll=false --runInBand
DISABLE_ESLINT_PLUGIN=true GENERATE_SOURCEMAP=false pnpm run build
```

On Linux with Docker, `python3 tests/integration/backend_actions.py` runs a disposable, loopback-only official backend with Soulseek connection disabled, seeds synthetic transfer records, and verifies completed/queue clearing. It does not mount production data or use account credentials.

The inherited CRA ESLint webpack integration is disabled for production builds because its plugin configuration does not resolve reliably. Behavior tests run separately in CI. The upstream dependency stack is retained; validate compatibility before upgrading beyond backend 0.26.2.

Optional `installation-contacts.json` can contain a JSON array of usernames beside `index.html`. It seeds contacts when the browser has no saved list. It is a static asset, not a secret store; never put credentials in it. It is excluded from Git, Docker builds and releases.

## Questions

**Is slskprime an official Soulseek or slskd release?** No. It is an independently modified frontend, with its own branding and source repository.

**Does it replace the backend?** No. The official, unmodified slskd backend handles the Soulseek connection, authentication, file transfers and storage.

**Will installing the frontend move my downloads?** No. The existing-installation method updates web files only and creates a backup first. Keep your existing storage configuration.

**Can I share an idea or report a problem?** Yes. [Open an issue](https://github.com/moskwen/slskprime/issues/new/choose). Include the frontend and backend versions, steps to reproduce and the browser you used. Leave out passwords, tokens and private configuration.

## License and origin

Origin: [slskd 0.26.2 frontend](https://github.com/slskd/slskd/tree/0.26.2/src/web), JP Dillingham and contributors. Modifications: slskprime contributors, 2026.

Licensed under **AGPL-3.0-only with the upstream Additional Terms**, reproduced completely in [LICENSE](LICENSE). Retain license, attribution and modification notices. Font licenses are in `third-party-licenses/`. The interface links to its corresponding source. This is not an official Soulseek or slskd product, and neither project endorses it.

Completed search-response caching is bounded to four searches / 100,000 file entries and isolated by authenticated session. Recent remote browse caches are bounded by user and file count. Large directory and contact lists are paginated; descendant files are collected only for an explicit folder download. These changes reduce repeated frontend work; live performance still depends on the backend, network and remote peer.
