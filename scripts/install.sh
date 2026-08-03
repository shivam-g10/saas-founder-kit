#!/bin/sh
set -eu

repo="${SFK_INSTALL_REPO:-shivam-g10/saas-founder-kit}"
install_dir="${SFK_INSTALL_DIR:-$HOME/.local/bin}"
version="${SFK_VERSION:-}"
api_base="${SFK_API_BASE:-https://api.github.com}"

if [ -z "$version" ]; then
    version="$(curl -fsSL -H 'Accept: application/vnd.github+json' "$api_base/repos/$repo/releases/latest" |
        sed -n 's/.*"tag_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' |
        head -n 1)"
fi

if ! printf '%s\n' "$version" | grep -Eq '^v[0-9]+\.[0-9]+\.[0-9]+$'; then
    echo "Invalid release version: $version" >&2
    exit 1
fi

case "$(uname -s):$(uname -m)" in
    Linux:x86_64) target="x86_64-unknown-linux-gnu" ;;
    Darwin:x86_64) target="x86_64-apple-darwin" ;;
    Darwin:arm64) target="aarch64-apple-darwin" ;;
    *) echo "Unsupported platform: $(uname -s) $(uname -m)" >&2; exit 1 ;;
esac

archive_name="sfk-$version-$target.tar.gz"
release_base="${SFK_RELEASE_BASE:-https://github.com/$repo/releases/download}/$version"
temporary_dir="$(mktemp -d "${TMPDIR:-/tmp}/sfk-install.XXXXXX")"
trap 'rm -rf "$temporary_dir"' EXIT HUP INT TERM

curl -fsSL "$release_base/$archive_name" -o "$temporary_dir/$archive_name"
curl -fsSL "$release_base/SHA256SUMS" -o "$temporary_dir/SHA256SUMS"

expected_checksum="$(awk -v name="$archive_name" '$2 == name { print $1; exit }' "$temporary_dir/SHA256SUMS")"
if [ -z "$expected_checksum" ]; then
    echo "Checksum missing for $archive_name" >&2
    exit 1
fi

if command -v sha256sum >/dev/null 2>&1; then
    actual_checksum="$(sha256sum "$temporary_dir/$archive_name" | awk '{ print $1 }')"
else
    actual_checksum="$(shasum -a 256 "$temporary_dir/$archive_name" | awk '{ print $1 }')"
fi

if [ "$actual_checksum" != "$expected_checksum" ]; then
    echo "Checksum mismatch for $archive_name" >&2
    exit 1
fi

tar -xzf "$temporary_dir/$archive_name" -C "$temporary_dir"
mkdir -p "$install_dir"
install -m 0755 "$temporary_dir/sfk" "$install_dir/sfk"
"$install_dir/sfk" --version
echo "Installed $install_dir/sfk"

case ":$PATH:" in
    *":$install_dir:"*) echo "Run: sfk doctor" ;;
    *) echo "Add $install_dir to PATH, then run: sfk doctor" ;;
esac
