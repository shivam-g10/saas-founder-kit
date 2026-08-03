param(
    [string]$Version = $env:SFK_VERSION,
    [string]$InstallDir = $(if ($env:SFK_INSTALL_DIR) { $env:SFK_INSTALL_DIR } else { Join-Path $env:LOCALAPPDATA "Programs\sfk" })
)

$ErrorActionPreference = "Stop"
$repo = if ($env:SFK_INSTALL_REPO) { $env:SFK_INSTALL_REPO } else { "shivam-g10/saas-founder-kit" }
$apiBase = if ($env:SFK_API_BASE) { $env:SFK_API_BASE.TrimEnd('/') } else { "https://api.github.com" }

if (-not $Version) {
    $release = Invoke-RestMethod -Uri "$apiBase/repos/$repo/releases/latest"
    $Version = $release.tag_name
}

if ($Version -notmatch '^v\d+\.\d+\.\d+$') {
    throw "Invalid release version: $Version"
}

$target = "x86_64-pc-windows-msvc"
$archiveName = "sfk-$Version-$target.zip"
$releaseBase = if ($env:SFK_RELEASE_BASE) {
    "$($env:SFK_RELEASE_BASE.TrimEnd('/'))/$Version"
} else {
    "https://github.com/$repo/releases/download/$Version"
}
$temporaryDir = Join-Path ([System.IO.Path]::GetTempPath()) "sfk-install-$([guid]::NewGuid())"

New-Item -ItemType Directory -Path $temporaryDir | Out-Null

try {
    $archivePath = Join-Path $temporaryDir $archiveName
    $checksumsPath = Join-Path $temporaryDir "SHA256SUMS"
    Invoke-WebRequest -Uri "$releaseBase/$archiveName" -OutFile $archivePath
    Invoke-WebRequest -Uri "$releaseBase/SHA256SUMS" -OutFile $checksumsPath

    $checksumLine = Get-Content -LiteralPath $checksumsPath |
        Where-Object { $_ -match "^([0-9a-fA-F]{64})\s+\*?$([regex]::Escape($archiveName))$" } |
        Select-Object -First 1
    if (-not $checksumLine) {
        throw "Checksum missing for $archiveName"
    }

    $expectedChecksum = ($checksumLine -split '\s+')[0].ToLowerInvariant()
    $actualChecksum = (Get-FileHash -LiteralPath $archivePath -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actualChecksum -ne $expectedChecksum) {
        throw "Checksum mismatch for $archiveName"
    }

    $expandedPath = Join-Path $temporaryDir "expanded"
    Expand-Archive -LiteralPath $archivePath -DestinationPath $expandedPath
    New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
    $destination = Join-Path $InstallDir "sfk.exe"
    Copy-Item -LiteralPath (Join-Path $expandedPath "sfk.exe") -Destination $destination -Force

    if (-not $env:SFK_SKIP_PATH_UPDATE) {
        $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
        $pathEntries = @($userPath -split ';' | Where-Object { $_ })
        if ($InstallDir -notin $pathEntries) {
            $updatedPath = (@($pathEntries) + $InstallDir) -join ';'
            [Environment]::SetEnvironmentVariable("Path", $updatedPath, "User")
        }
    }
    $env:Path = "$InstallDir;$env:Path"

    & $destination --version
    Write-Host "Installed $destination"
    Write-Host "Open a new terminal, then run: sfk doctor"
}
finally {
    if (Test-Path -LiteralPath $temporaryDir) {
        Remove-Item -LiteralPath $temporaryDir -Recurse -Force
    }
}
