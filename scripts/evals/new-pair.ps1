[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$ControlPath,

    [Parameter(Mandatory = $true)]
    [string]$TreatmentPath,

    [Parameter(Mandatory = $true)]
    [string]$KitBinary,

    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[A-Fa-f0-9]{64}$')]
    [string]$KitSha256,

    [string]$ProjectName = 'Eval Project',

    [ValidateSet('claude', 'codex', 'both')]
    [string]$Agent = 'codex'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Resolve-FullPath {
    param([Parameter(Mandatory = $true)][string]$Path)

    if ([System.IO.Path]::IsPathRooted($Path)) {
        return [System.IO.Path]::GetFullPath($Path)
    }

    return [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $Path))
}

function Assert-EmptyDirectory {
    param([Parameter(Mandatory = $true)][string]$Path)

    if (Test-Path -LiteralPath $Path) {
        $item = Get-Item -LiteralPath $Path -Force
        if (-not $item.PSIsContainer) {
            throw "Target is not a directory: $Path"
        }

        if (Get-ChildItem -LiteralPath $Path -Force | Select-Object -First 1) {
            throw "Refusing non-empty target: $Path"
        }

        return
    }

    New-Item -ItemType Directory -Path $Path | Out-Null
}

function Get-TreeFingerprint {
    param([Parameter(Mandatory = $true)][string]$Root)

    $resolvedRoot = Resolve-FullPath $Root
    $entries = Get-ChildItem -LiteralPath $resolvedRoot -Recurse -Force -File |
        ForEach-Object {
            $relative = [System.IO.Path]::GetRelativePath($resolvedRoot, $_.FullName).Replace('\', '/')
            $fileHash = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
            "$relative`0$fileHash"
        } |
        Sort-Object

    $payload = [System.Text.Encoding]::UTF8.GetBytes(($entries -join "`n"))
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try {
        return ([System.Convert]::ToHexString($sha.ComputeHash($payload))).ToLowerInvariant()
    }
    finally {
        $sha.Dispose()
    }
}

function Assert-SameTree {
    param(
        [Parameter(Mandatory = $true)][string]$Expected,
        [Parameter(Mandatory = $true)][string]$Actual,
        [Parameter(Mandatory = $true)][string]$Label
    )

    $expectedHash = Get-TreeFingerprint $Expected
    $actualHash = Get-TreeFingerprint $Actual
    if ($expectedHash -ne $actualHash) {
        throw "$Label differs: expected $expectedHash, found $actualHash"
    }

    return $actualHash
}

$repoRoot = Resolve-FullPath (Join-Path $PSScriptRoot '..\..')
$contractRoot = Join-Path $repoRoot 'docs\evals\contracts\local-app-v1'
$contractSource = Join-Path $contractRoot 'builder-visible\.eval'
$installer = Join-Path $contractRoot 'install.mjs'
$control = Resolve-FullPath $ControlPath
$treatment = Resolve-FullPath $TreatmentPath
$kit = Resolve-FullPath $KitBinary

if ($control -eq $treatment) {
    throw 'Control and treatment targets must differ.'
}
if (-not (Test-Path -LiteralPath $installer -PathType Leaf)) {
    throw "Missing contract installer: $installer"
}
if (-not (Test-Path -LiteralPath $contractSource -PathType Container)) {
    throw "Missing contract source: $contractSource"
}
if (-not (Test-Path -LiteralPath $kit -PathType Leaf)) {
    throw "Missing kit binary: $kit"
}

$actualKitHash = (Get-FileHash -LiteralPath $kit -Algorithm SHA256).Hash.ToLowerInvariant()
$expectedKitHash = $KitSha256.ToLowerInvariant()
if ($actualKitHash -ne $expectedKitHash) {
    throw "Pinned kit hash mismatch: expected $expectedKitHash, found $actualKitHash"
}

Assert-EmptyDirectory $control
Assert-EmptyDirectory $treatment

$node = Get-Command node -ErrorAction Stop
$installerOutput = & $node.Source $installer $control $treatment
if ($LASTEXITCODE -ne 0) {
    throw "Contract installer failed with exit code $LASTEXITCODE"
}

$controlContract = Join-Path $control '.eval'
$treatmentContract = Join-Path $treatment '.eval'
$sourceHash = Assert-SameTree -Expected $contractSource -Actual $controlContract -Label 'Control contract'
$initialPairHash = Assert-SameTree -Expected $controlContract -Actual $treatmentContract -Label 'Initial arm contracts'

& $kit init $treatment --name $ProjectName --agent $Agent
if ($LASTEXITCODE -ne 0) {
    throw "Treatment initialization failed with exit code $LASTEXITCODE"
}

$embeddedBin = Join-Path $treatment '.saas-founder-kit\bin'
$embeddedKit = Join-Path $embeddedBin 'sfk.exe'
New-Item -ItemType Directory -Path $embeddedBin | Out-Null
Copy-Item -LiteralPath $kit -Destination $embeddedKit
$embeddedKitHash = (Get-FileHash -LiteralPath $embeddedKit -Algorithm SHA256).Hash.ToLowerInvariant()
if ($embeddedKitHash -ne $actualKitHash) {
    throw "Embedded kit hash mismatch: expected $actualKitHash, found $embeddedKitHash"
}

$postInitControlHash = Assert-SameTree -Expected $contractSource -Actual $controlContract -Label 'Post-init control contract'
$postInitTreatmentHash = Assert-SameTree -Expected $contractSource -Actual $treatmentContract -Label 'Post-init treatment contract'
if ($postInitControlHash -ne $postInitTreatmentHash) {
    throw 'Contract trees differ after treatment initialization.'
}

$reportedContractHash = $installerOutput |
    Where-Object { $_ -match '^contract_sha256=' } |
    Select-Object -First 1
if (-not $reportedContractHash) {
    throw 'Contract installer did not report contract_sha256.'
}

Write-Output 'pair_setup=complete'
Write-Output 'isolation=not-configured'
Write-Output "harness_contract=local-app-v1"
Write-Output $reportedContractHash
Write-Output "seed_tree_sha256=$sourceHash"
Write-Output "initial_pair_tree_sha256=$initialPairHash"
Write-Output "post_init_pair_tree_sha256=$postInitTreatmentHash"
Write-Output "kit_binary_sha256=$actualKitHash"
Write-Output "kit_binary=$kit"
Write-Output "embedded_kit_binary=$embeddedKit"
Write-Output "control_workspace=$control"
Write-Output "treatment_workspace=$treatment"
$initializationArgv = @($kit, 'init', $treatment, '--name', $ProjectName, '--agent', $Agent) |
    ConvertTo-Json -Compress
Write-Output "initialization_argv=$initializationArgv"
