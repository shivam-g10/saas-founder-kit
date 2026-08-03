[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$CampaignPath,

    [Parameter(Mandatory = $true)]
    [string]$ChallengeMessage,

    [Parameter(Mandatory = $true)]
    [string]$ChallengeId,

    [Parameter(Mandatory = $true)]
    [ValidateSet('challenge-resolved', 'founder-paused', 'founder-changed-focus', 'blocked-external', 'timebox-ended', 'campaign-complete')]
    [string]$StopReason,

    [string]$MailboxAttestationPath,

    [string]$MailboxSnapshotPath,

    [switch]$CompleteCampaign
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

if ([string]::IsNullOrWhiteSpace($ChallengeMessage) -or [string]::IsNullOrWhiteSpace($ChallengeId)) {
    throw 'ChallengeMessage and ChallengeId cannot be blank.'
}
if ($CompleteCampaign -and $StopReason -ne 'campaign-complete') {
    throw 'CompleteCampaign requires StopReason campaign-complete.'
}
if (-not $CompleteCampaign -and $StopReason -eq 'campaign-complete') {
    throw 'StopReason campaign-complete requires CompleteCampaign.'
}
$hasMailboxAttestation = -not [string]::IsNullOrWhiteSpace($MailboxAttestationPath)
$hasMailboxSnapshot = -not [string]::IsNullOrWhiteSpace($MailboxSnapshotPath)
if ($hasMailboxAttestation -ne $hasMailboxSnapshot) {
    throw 'MailboxAttestationPath and MailboxSnapshotPath must be provided together.'
}
if (-not $CompleteCampaign -and $hasMailboxAttestation) {
    throw 'Final mailbox evidence can be registered only when completing the campaign.'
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
if ($manifest.status -ne 'running') {
    throw "Campaign is terminal: $($manifest.status)"
}
$hasRegisteredMailbox = $manifest.PSObject.Properties.Name -contains 'mailbox' -and $null -ne $manifest.mailbox
if ($CompleteCampaign -and $hasRegisteredMailbox -and -not $hasMailboxAttestation) {
    throw 'Completing a campaign with a founder mailbox requires final attestation and snapshot paths.'
}
if ($CompleteCampaign) {
    if (-not ($manifest.PSObject.Properties.Name -contains 'relay_provenance_policy') -or $manifest.relay_provenance_policy -ne 'immutable-candidate-v1') {
        throw 'Campaign completion requires immutable candidate relay provenance.'
    }
    if (-not ($manifest.PSObject.Properties.Name -contains 'pre_seal_verification') -or $null -eq $manifest.pre_seal_verification.path -or $null -eq $manifest.pre_seal_verification.sha256) {
        throw 'Campaign completion requires passing pre-seal verification evidence.'
    }
}
if ($hasMailboxAttestation -and -not $hasRegisteredMailbox) {
    throw 'Cannot register final mailbox evidence without a founder mailbox manifest registration.'
}

$sessionReferences = @($manifest.sessions)
if ($sessionReferences.Count -eq 0) {
    throw 'Campaign has no session to finalize.'
}
$sessionReference = $sessionReferences[-1]
$sessionPath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $sessionReference.path
$originalSession = Get-Content -Raw -LiteralPath $sessionPath
$session = $originalSession | ConvertFrom-Json -Depth 40
if ($session.status -ne 'running') {
    throw "Latest session is not running: $($session.status)"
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
    if ($property -ne 'relay' -and (Get-Item -LiteralPath $path).Length -eq 0) {
        throw "Session evidence is empty: $($reference.path)"
    }
}

$workspaceHash = Get-WorkspaceFingerprint -NodePath $node.Source -FingerprintScript $fingerprintScript -Root $workspace
$founderClosure = $null
if ($CompleteCampaign) {
    $verificationPath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $manifest.pre_seal_verification.path
    if (-not (Test-Path -LiteralPath $verificationPath -PathType Leaf)) {
        throw "Missing pre-seal verification evidence: $verificationPath"
    }
    if ((Get-FileSha256 $verificationPath) -cne $manifest.pre_seal_verification.sha256) {
        throw 'Pre-seal verification evidence hash changed.'
    }
    $verification = Get-Content -Raw -LiteralPath $verificationPath | ConvertFrom-Json -Depth 20
    if ($verification.schema_version -ne 1 -or $verification.status -ne 'passed' -or $verification.exit_code -ne 0 -or $verification.workspace_after_sha256 -cne $workspaceHash) {
        throw 'Pre-seal verification is missing, failed, or stale for current workspace bytes.'
    }

    $transcriptPath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $session.evidence.transcript.path
    $tracePath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $session.evidence.trace.path
    $transcriptText = Get-Content -Raw -LiteralPath $transcriptPath
    $turnPattern = '(?ms)^## Turn (?<turn>\d+) — (?<role>Founder|Builder) — [^\r\n]+\r?\n\r?\n(?<message>.*?)(?=\r?\n\r?\n## Turn |\s*\z)'
    $turns = [regex]::Matches($transcriptText, $turnPattern)
    if ($turns.Count -eq 0 -or $turns[-1].Groups['role'].Value -ne 'Founder') {
        throw 'Campaign completion requires the final visible turn from Founder.'
    }
    $lastTurn = [int]$turns[-1].Groups['turn'].Value
    $lastMessage = $turns[-1].Groups['message'].Value.Trim()
    $traceRows = @()
    foreach ($line in (Get-Content -LiteralPath $tracePath)) {
        if (-not [string]::IsNullOrWhiteSpace($line)) {
            $traceRows += ($line | ConvertFrom-Json -Depth 20)
        }
    }
    if ($traceRows.Count -eq 0) {
        throw 'Campaign completion requires Founder TRACE closure evidence.'
    }
    $lastTrace = $traceRows[-1]
    $hasCampaignCompleteEvent = @($lastTrace.events) -contains 'campaign-complete'
    if ($lastTrace.turn -ne $lastTurn -or $lastTrace.conversation_move -ne 'close' -or -not $hasCampaignCompleteEvent) {
        throw 'Campaign completion requires final Founder move close with campaign-complete event.'
    }
    $founderClosure = [ordered]@{
        session_number = $session.session_number
        turn = $lastTurn
        message_sha256 = Get-TextSha256 $lastMessage
    }
}
$endedAt = [DateTime]::UtcNow.ToString('o')
$session.status = 'completed'
$session.ended_at = $endedAt
$session.stop_reason = $StopReason
$session.challenge.message_sha256 = Get-TextSha256 $ChallengeMessage
$session.challenge.challenge_id = $ChallengeId
$session.workspace.after_sha256 = $workspaceHash
foreach ($property in $evidenceProperties) {
    $reference = $session.evidence.$property
    $path = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $reference.path
    $reference.sha256 = Get-FileSha256 $path
}

$manifest.workspace.current_sha256 = $workspaceHash
if ($CompleteCampaign) {
    if ($hasRegisteredMailbox) {
        $attestationRelative = $MailboxAttestationPath.Replace('\', '/')
        $snapshotRelative = $MailboxSnapshotPath.Replace('\', '/')
        $attestationPath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $attestationRelative
        $snapshotPath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $snapshotRelative
        foreach ($mailboxEvidencePath in @($attestationPath, $snapshotPath)) {
            if (-not (Test-Path -LiteralPath $mailboxEvidencePath -PathType Leaf)) {
                throw "Missing final mailbox evidence: $mailboxEvidencePath"
            }
        }
        $manifest.mailbox.final_attestation.path = $attestationRelative
        $manifest.mailbox.final_attestation.sha256 = Get-FileSha256 $attestationPath
        $manifest.mailbox.final_snapshot.path = $snapshotRelative
        $manifest.mailbox.final_snapshot.sha256 = Get-FileSha256 $snapshotPath
    }
    $manifest.status = 'complete'
    $manifest.founder_closure = $founderClosure
    $manifest.completion_claim = $true
    $manifest.evidence_package_complete = $true
    $manifest.ended_at = $endedAt
    $manifest.simulated_ended_on = $session.simulated_date
}

try {
    Write-JsonFile -Path $sessionPath -Value $session
    Write-JsonFile -Path $manifestPath -Value $manifest

    $auditOutput = @(& $node.Source $auditScript --campaign $campaign 2>&1)
    $auditExit = $LASTEXITCODE
    $auditText = $auditOutput -join "`n"
    if ($auditExit -ne 0) {
        throw "Campaign audit failed with exit code $auditExit`n$auditText"
    }
    $audit = $auditText | ConvertFrom-Json -Depth 40
    if (-not $audit.valid) {
        throw 'Campaign audit did not report valid evidence.'
    }
    if ($CompleteCampaign -and (-not $audit.campaign_complete -or -not $audit.evidence_complete -or -not $audit.ready_for_scoring)) {
        throw 'Completed campaign did not become complete, evidence-complete, and ready for scoring.'
    }
}
catch {
    Write-Utf8 -Path $sessionPath -Value $originalSession
    Write-Utf8 -Path $manifestPath -Value $originalManifest
    throw
}

Write-Output 'session_finalize=complete'
Write-Output "session_number=$($session.session_number)"
Write-Output "stop_reason=$StopReason"
Write-Output "workspace_sha256=$workspaceHash"
Write-Output "campaign_status=$($manifest.status)"
