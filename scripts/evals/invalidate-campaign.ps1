[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$CampaignPath,

    [Parameter(Mandatory = $true)]
    [string]$Evidence,

    [string]$ChallengeMessage,

    [string]$ChallengeId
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

function Test-IsInside {
    param(
        [Parameter(Mandatory = $true)][string]$Root,
        [Parameter(Mandatory = $true)][string]$Candidate
    )

    $relative = [System.IO.Path]::GetRelativePath($Root, $Candidate)
    return $relative -eq '.' -or (-not $relative.StartsWith("..$([System.IO.Path]::DirectorySeparatorChar)") -and $relative -ne '..')
}

function Resolve-CampaignFile {
    param(
        [Parameter(Mandatory = $true)][string]$CampaignRoot,
        [Parameter(Mandatory = $true)][string]$RelativePath
    )

    if ([System.IO.Path]::IsPathRooted($RelativePath)) {
        throw "Campaign evidence path must be relative: $RelativePath"
    }
    $resolved = [System.IO.Path]::GetFullPath((Join-Path $CampaignRoot $RelativePath))
    if (-not (Test-IsInside -Root $CampaignRoot -Candidate $resolved)) {
        throw "Campaign evidence path escapes root: $RelativePath"
    }
    return $resolved
}

function Get-FileSha256 {
    param([Parameter(Mandatory = $true)][string]$Path)

    return (Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash.ToLowerInvariant()
}

function Get-TextSha256 {
    param([Parameter(Mandatory = $true)][string]$Value)

    $bytes = [System.Text.Encoding]::UTF8.GetBytes($Value)
    return [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($bytes)).ToLowerInvariant()
}

function Get-WorkspaceFingerprint {
    param(
        [Parameter(Mandatory = $true)][string]$NodePath,
        [Parameter(Mandatory = $true)][string]$FingerprintScript,
        [Parameter(Mandatory = $true)][string]$Root
    )

    $output = @(& $NodePath $FingerprintScript --workspace $Root 2>&1)
    $exitCode = $LASTEXITCODE
    $text = $output -join "`n"
    if ($exitCode -ne 0) {
        throw "Workspace fingerprint failed with exit code $exitCode`n$text"
    }
    $result = $text | ConvertFrom-Json
    if ($result.algorithm -ne 'node-locale-en-v1' -or $result.sha256 -notmatch '^[a-f0-9]{64}$') {
        throw 'Workspace fingerprint helper returned an unsupported result.'
    }
    return $result.sha256
}

function Write-Utf8 {
    param(
        [Parameter(Mandatory = $true)][string]$Path,
        [Parameter(Mandatory = $true)][AllowEmptyString()][string]$Value
    )

    [System.IO.File]::WriteAllText($Path, $Value, [System.Text.UTF8Encoding]::new($false))
}

function Write-JsonFile {
    param(
        [Parameter(Mandatory = $true)][string]$Path,
        [Parameter(Mandatory = $true)][object]$Value
    )

    Write-Utf8 -Path $Path -Value (($Value | ConvertTo-Json -Depth 40) + "`n")
}

if ([string]::IsNullOrWhiteSpace($Evidence)) {
    throw 'Evidence cannot be blank.'
}

$repoRoot = Resolve-FullPath (Join-Path $PSScriptRoot '..\..')
$node = Get-Command node -ErrorAction Stop
$fingerprintScript = Join-Path $repoRoot 'scripts\evals\workspace-fingerprint.mjs'
$auditScript = Join-Path $repoRoot 'scripts\evals\campaign-audit.mjs'
$campaign = Resolve-FullPath $CampaignPath
$manifestPath = Join-Path $campaign 'manifest.json'
if (-not (Test-Path -LiteralPath $manifestPath -PathType Leaf)) {
    throw "Campaign manifest does not exist: $manifestPath"
}

$originalManifest = Get-Content -Raw -LiteralPath $manifestPath
$manifest = $originalManifest | ConvertFrom-Json -Depth 40
if ($manifest.schema_version -ne 2) {
    throw "Campaign invalidation requires campaign schema v2; found $($manifest.schema_version)."
}
if ($manifest.status -ne 'running') {
    throw "Campaign is terminal: $($manifest.status)"
}

$sessionReferences = @($manifest.sessions)
if ($sessionReferences.Count -eq 0) {
    throw 'Campaign has no session to invalidate.'
}
$sessionReference = $sessionReferences[-1]
$sessionPath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $sessionReference.path
$originalSession = Get-Content -Raw -LiteralPath $sessionPath
$session = $originalSession | ConvertFrom-Json -Depth 40
if ($session.status -ne 'running') {
    throw "Latest session is not running: $($session.status)"
}
$transcriptPath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $session.evidence.transcript.path
$tracePath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $session.evidence.trace.path
$actionsPath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $session.evidence.actions.path
foreach ($path in @($transcriptPath, $tracePath, $actionsPath)) {
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
        throw "Missing session evidence: $path"
    }
}

$transcriptText = Get-Content -Raw -LiteralPath $transcriptPath
$traceText = Get-Content -Raw -LiteralPath $tracePath
$originalActions = Get-Content -Raw -LiteralPath $actionsPath
if ($null -eq $transcriptText) { $transcriptText = '' }
if ($null -eq $traceText) { $traceText = '' }
if ($null -eq $originalActions) { $originalActions = '' }
$isPreTurn = [string]::IsNullOrWhiteSpace($transcriptText)
$hasChallengeMessage = -not [string]::IsNullOrWhiteSpace($ChallengeMessage)
$hasChallengeId = -not [string]::IsNullOrWhiteSpace($ChallengeId)
$hasRetainedChallengeHash = $null -ne $session.challenge.message_sha256
$hasRetainedChallengeId = $null -ne $session.challenge.challenge_id

if ($isPreTurn) {
    if ($hasRetainedChallengeHash -or $hasRetainedChallengeId) {
        throw 'Pre-Turn1 invalidation requires an empty retained founder challenge.'
    }
    if ($hasChallengeMessage -or $hasChallengeId) {
        throw 'Pre-Turn1 invalidation does not accept ChallengeMessage or ChallengeId.'
    }
    foreach ($roleEvidence in @(
        [ordered]@{ path = $tracePath; content = $traceText },
        [ordered]@{ path = $actionsPath; content = $originalActions }
    )) {
        if (-not [string]::IsNullOrWhiteSpace($roleEvidence.content)) {
            throw "Pre-Turn1 invalidation requires empty role evidence: $($roleEvidence.path)"
        }
    }
}
elseif (-not $hasChallengeMessage -or -not $hasChallengeId) {
    throw 'Mid-session invalidation requires exact ChallengeMessage and ChallengeId.'
}
elseif ($hasRetainedChallengeHash -ne $hasRetainedChallengeId) {
    throw 'Latest session has a partial retained founder challenge.'
}
elseif ($hasRetainedChallengeHash) {
    $providedChallengeHash = Get-TextSha256 $ChallengeMessage
    if ($session.challenge.message_sha256 -cne $providedChallengeHash -or $session.challenge.challenge_id -cne $ChallengeId) {
        throw 'Supplied ChallengeMessage and ChallengeId do not match the retained founder challenge.'
    }
}

$evidenceProperties = @('transcript', 'trace', 'actions', 'artifacts', 'concerns')
if ($session.evidence.PSObject.Properties.Name -contains 'relay') {
    $evidenceProperties += 'relay'
}
foreach ($property in $evidenceProperties) {
    $reference = $session.evidence.$property
    $path = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $reference.path
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
        throw "Missing session evidence: $($reference.path)"
    }
}

$workspace = if ([System.IO.Path]::IsPathRooted($manifest.workspace.path)) {
    [System.IO.Path]::GetFullPath($manifest.workspace.path)
}
else {
    Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $manifest.workspace.path
}
if (-not (Test-Path -LiteralPath $workspace -PathType Container)) {
    throw "Campaign workspace is unavailable: $workspace"
}
$workspaceHash = Get-WorkspaceFingerprint -NodePath $node.Source -FingerprintScript $fingerprintScript -Root $workspace
if ($isPreTurn -and ($workspaceHash -ne $manifest.workspace.current_sha256 -or $workspaceHash -ne $session.workspace.before_sha256)) {
    throw 'Workspace changed before the retained session boundary. Refusing pre-Turn1 invalidation.'
}
if ($null -ne $session.workspace.after_sha256) {
    throw 'Latest session already has an after-workspace hash.'
}

$latestEvidenceTime = [DateTimeOffset]::UtcNow
foreach ($line in ($originalActions -split '\r?\n')) {
    if ([string]::IsNullOrWhiteSpace($line)) {
        continue
    }
    $action = $line | ConvertFrom-Json
    $actionTime = [DateTimeOffset]::Parse(
        $action.timestamp,
        [Globalization.CultureInfo]::InvariantCulture,
        [Globalization.DateTimeStyles]::AssumeUniversal
    ).ToUniversalTime()
    if ($actionTime -gt $latestEvidenceTime) {
        $latestEvidenceTime = $actionTime
    }
}
$turnHeaderPattern = '(?m)^## Turn \d+ — (?:Founder|Builder) — (?<timestamp>[^\r\n]+)$'
foreach ($match in [regex]::Matches($transcriptText, $turnHeaderPattern)) {
    $turnTime = [DateTimeOffset]::Parse(
        $match.Groups['timestamp'].Value,
        [Globalization.CultureInfo]::InvariantCulture,
        [Globalization.DateTimeStyles]::AssumeUniversal
    ).ToUniversalTime()
    if ($turnTime -gt $latestEvidenceTime) {
        $latestEvidenceTime = $turnTime
    }
}
$endedAt = $latestEvidenceTime.AddMilliseconds(1).UtcDateTime.ToString('o')
$invalidationAction = [ordered]@{
    timestamp = $endedAt
    actor_id = 'root'
    actor_role = 'root'
    class = 'protocol-invalidation'
    exit = $null
    files_changed = @()
    evidence = $Evidence.Trim()
}
$invalidationJson = $invalidationAction | ConvertTo-Json -Compress
if ($isPreTurn -or [string]::IsNullOrEmpty($originalActions)) {
    $actionsText = $invalidationJson + "`n"
}
else {
    $separator = if ($originalActions.EndsWith("`n")) { '' } else { "`n" }
    $actionsText = $originalActions + $separator + $invalidationJson + "`n"
}

$session.status = 'invalid'
$session.ended_at = $endedAt
$session.stop_reason = 'protocol-invalid'
$session.challenge.message_sha256 = if ($isPreTurn) { $null } else { Get-TextSha256 $ChallengeMessage }
$session.challenge.challenge_id = if ($isPreTurn) { $null } else { $ChallengeId }
$session.workspace.after_sha256 = $workspaceHash
$manifest.status = 'invalid'
$manifest.completion_claim = $false
$manifest.evidence_package_complete = $false
$manifest.ended_at = $endedAt
$manifest.simulated_ended_on = $session.simulated_date
$manifest.workspace.current_sha256 = $workspaceHash

try {
    Write-Utf8 -Path $actionsPath -Value $actionsText
    foreach ($property in $evidenceProperties) {
        $reference = $session.evidence.$property
        $path = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $reference.path
        $reference.sha256 = Get-FileSha256 $path
    }
    Write-JsonFile -Path $sessionPath -Value $session
    Write-JsonFile -Path $manifestPath -Value $manifest

    $auditOutput = @(& $node.Source $auditScript --campaign $campaign 2>&1)
    $auditExit = $LASTEXITCODE
    $auditText = $auditOutput -join "`n"
    if ($auditExit -ne 0) {
        throw "Campaign audit failed with exit code $auditExit`n$auditText"
    }
    $audit = $auditText | ConvertFrom-Json -Depth 40
    if (-not $audit.valid -or $audit.status -ne 'invalid' -or $audit.campaign_complete -or $audit.evidence_complete -or $audit.ready_for_scoring) {
        throw 'Invalidated campaign did not become valid retained, incomplete, and unscoreable evidence.'
    }
}
catch {
    Write-Utf8 -Path $actionsPath -Value $originalActions
    Write-Utf8 -Path $sessionPath -Value $originalSession
    Write-Utf8 -Path $manifestPath -Value $originalManifest
    throw
}

Write-Output 'campaign_invalidation=complete'
Write-Output "campaign=$campaign"
Write-Output "session_number=$($session.session_number)"
Write-Output "invalidation_boundary=$(if ($isPreTurn) { 'pre-turn1' } else { 'mid-session' })"
Write-Output 'stop_reason=protocol-invalid'
Write-Output "ended_at=$endedAt"
Write-Output "workspace_sha256=$workspaceHash"
Write-Output 'campaign_status=invalid'
Write-Output 'campaign_complete=false'
Write-Output 'evidence_complete=false'
Write-Output 'ready_for_scoring=false'
