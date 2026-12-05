# Homebrew

Drive Homebrew from the search bar: review outdated packages, search, inspect, install, upgrade, clean up and check the installation.

Commands that name a formula or cask reject a value that starts with a dash or contains whitespace, and pass the rest after `--` so it cannot be read as a flag.

| Command | What it does | Argument |
| --- | --- | --- |
| Homebrew · Outdated | List formulae and casks with newer versions available | — |
| Homebrew · Search | Search formulae and casks | `query` |
| Homebrew · Info | Show details for one formula or cask | `formula` |
| Homebrew · Install | Install a formula or cask | `formula` |
| Homebrew · Upgrade One | Upgrade a single formula or cask | `formula` |
| Homebrew · Upgrade All | `brew upgrade` — everything outdated | — |
| Homebrew · Cleanup | Remove stale downloads and old versions | — |
| Homebrew · Doctor | Check the Homebrew installation for problems | — |
| Homebrew · Services | List brew services and their state | — |

## Permissions

- `shell:spawn` — run `/bin/sh` and the `brew` binary. `brew` lives under `/opt/homebrew`, which the launcher does not auto-trust for a direct spawn, so calls go through `/bin/sh` with each argument quoted.

## Requires

- `brew` at `/opt/homebrew/bin/brew` — https://brew.sh.
