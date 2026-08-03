[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$CampaignPath,

    [Parameter(Mandatory = $true)]
    [string]$BuilderId,

    [Parameter(Mandatory = $true)]
    [string]$SimulatedDate,

    [string]$BuilderModel = 'gpt-5.6-sol',

    [string]$BuilderReasoning = 'high'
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

    Write-Utf8 -Path $Path -Value (($Value | ConvertTo-Json -Depth 30) + "`n")
}

function Get-FrozenPromptPath {
    param(
        [Parameter(Mandatory = $true)][object]$Manifest,
        [Parameter(Mandatory = $true)][string]$CampaignRoot,
        [Parameter(Mandatory = $true)][string]$Kind
    )

    $matches = @($Manifest.frozen_inputs | Where-Object { $_.kind -eq $Kind })
    if ($matches.Count -ne 1) {
        throw "Campaign must contain exactly one frozen $Kind input; found $($matches.Count)."
    }
    $relativePath = $matches[0].path.ToString().Replace('\', '/')
    $resolved = Resolve-CampaignFile -CampaignRoot $CampaignRoot -RelativePath $relativePath
    if (-not (Test-Path -LiteralPath $resolved -PathType Leaf)) {
        throw "Frozen $Kind input is unavailable: $relativePath"
    }
    return $relativePath
}

function Get-ExactPromptValue {
    param(
        [Parameter(Mandatory = $true)][string]$Prompt,
        [Parameter(Mandatory = $true)][string]$Prefix
    )

    $matches = @($Prompt -split "`r?`n" | Where-Object { $_.StartsWith($Prefix, [StringComparison]::Ordinal) })
    if ($matches.Count -ne 1) {
        throw "Expected exactly one $Prefix line in first builder prompt; found $($matches.Count)."
    }
    return $matches[0].Substring($Prefix.Length)
}

function Invoke-CampaignAudit {
    param(
        [Parameter(Mandatory = $true)][string]$NodePath,
        [Parameter(Mandatory = $true)][string]$AuditScript,
        [Parameter(Mandatory = $true)][string]$CampaignRoot
    )

    $output = @(& $NodePath $AuditScript --campaign $CampaignRoot 2>&1)
    $exitCode = $LASTEXITCODE
    $text = $output -join "`n"
    if ($exitCode -ne 0) {
        throw "Campaign audit failed with exit code $exitCode`n$text"
    }
    $parsed = $text | ConvertFrom-Json -Depth 30
    if (-not $parsed.valid) {
        throw 'Campaign audit did not report valid evidence.'
    }
    return [ordered]@{ result = $parsed; text = $text }
}

if ([string]::IsNullOrWhiteSpace($BuilderId) -or [string]::IsNullOrWhiteSpace($BuilderModel) -or [string]::IsNullOrWhiteSpace($BuilderReasoning)) {
    throw 'Builder ID, model, and reasoning cannot be blank.'
}

$parsedDate = [DateTime]::MinValue
if (-not [DateTime]::TryParseExact($SimulatedDate, 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::None, [ref]$parsedDate)) {
    throw 'SimulatedDate must use yyyy-MM-dd.'
}

$repoRoot = Resolve-FullPath (Join-Path $PSScriptRoot '..\..')
$campaign = Resolve-FullPath $CampaignPath
$manifestPath = Join-Path $campaign 'manifest.json'
if (-not (Test-Path -LiteralPath $manifestPath -PathType Leaf)) {
    throw "Campaign manifest does not exist: $manifestPath"
}

$originalManifest = Get-Content -Raw -LiteralPath $manifestPath
$manifest = $originalManifest | ConvertFrom-Json -Depth 30
if ($manifest.status -ne 'running') {
    throw "Campaign is terminal: $($manifest.status)"
}
if ($manifest.schema_version -ne 2) {
    throw "New campaign sessions require campaign protocol v2; found schema_version $($manifest.schema_version)."
}
$hasRuntimeIdentityPolicy = $manifest.PSObject.Properties.Name -contains 'runtime_identity_policy'
if ($hasRuntimeIdentityPolicy -and $manifest.runtime_identity_policy -ne 'immutable-session-v1') {
    throw "Unsupported runtime identity policy: $($manifest.runtime_identity_policy)"
}
$hasRelayProvenancePolicy = $manifest.PSObject.Properties.Name -contains 'relay_provenance_policy'
if ($hasRelayProvenancePolicy -and $manifest.relay_provenance_policy -ne 'immutable-candidate-v1') {
    throw "Unsupported relay provenance policy: $($manifest.relay_provenance_policy)"
}

$node = Get-Command node -ErrorAction Stop
$auditScript = Join-Path $repoRoot 'scripts\evals\campaign-audit.mjs'
$fingerprintScript = Join-Path $repoRoot 'scripts\evals\workspace-fingerprint.mjs'
$preAudit = Invoke-CampaignAudit -NodePath $node.Source -AuditScript $auditScript -CampaignRoot $campaign
if ($preAudit.result.status -ne 'running' -or $preAudit.result.campaign_complete) {
    throw 'Campaign must be structurally valid, running, and incomplete.'
}

$sessionReferences = @($manifest.sessions)
if ($sessionReferences.Count -ge [int]$manifest.maximum_sessions) {
    throw "Campaign already reached maximum sessions: $($manifest.maximum_sessions)"
}

$priorSessions = @()
foreach ($reference in $sessionReferences) {
    $sessionPath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $reference.path
    $priorSessions += Get-Content -Raw -LiteralPath $sessionPath | ConvertFrom-Json -Depth 30
}
if ($priorSessions | Where-Object { $_.status -eq 'running' }) {
    throw 'Campaign already has a running session.'
}
if ($priorSessions | Where-Object { $_.actors.builder.id -eq $BuilderId }) {
    throw "Builder ID was already used: $BuilderId"
}
if ($BuilderId -eq $manifest.founder.id -or $BuilderId -eq 'root') {
    throw 'Builder ID must be independent from founder and root.'
}

if ($priorSessions.Count -gt 0) {
    $lastDate = [DateTime]::ParseExact($priorSessions[-1].simulated_date, 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture)
    if ($parsedDate -lt $lastDate) {
        throw "SimulatedDate cannot be earlier than $($priorSessions[-1].simulated_date)."
    }
}

if ($null -eq $manifest.kit_binary) {
    throw 'Running campaign requires a kit binary pin.'
}
$kitBinary = [System.IO.Path]::GetFullPath($manifest.kit_binary.path)
if (-not (Test-Path -LiteralPath $kitBinary -PathType Leaf)) {
    throw "Pinned kit binary is unavailable: $kitBinary"
}
$kitBinarySha256 = Get-FileSha256 $kitBinary
if ($kitBinarySha256 -ne $manifest.kit_binary.sha256) {
    throw "Pinned kit binary changed: expected $($manifest.kit_binary.sha256), found $kitBinarySha256"
}

$workspace = if ([System.IO.Path]::IsPathRooted($manifest.workspace.path)) {
    [System.IO.Path]::GetFullPath($manifest.workspace.path)
}
else {
    [System.IO.Path]::GetFullPath((Join-Path $campaign $manifest.workspace.path))
}
if (-not (Test-Path -LiteralPath $workspace -PathType Container)) {
    throw "Campaign workspace is unavailable: $workspace"
}
$beforeHash = Get-WorkspaceFingerprint -NodePath $node.Source -FingerprintScript $fingerprintScript -Root $workspace
if ($beforeHash -ne $manifest.workspace.current_sha256) {
    throw "Workspace changed outside retained session boundary: expected $($manifest.workspace.current_sha256), found $beforeHash"
}

$sessionNumber = $sessionReferences.Count + 1
$sessionName = '{0:D3}' -f $sessionNumber
$sessionRelative = "sessions/$sessionName"
$sessionDirectory = Join-Path $campaign "sessions\$sessionName"
if (Test-Path -LiteralPath $sessionDirectory) {
    throw "Session directory already exists: $sessionDirectory"
}

$startedAt = [DateTime]::UtcNow.ToString('o')
$founder = $manifest.founder
$kitVersion = $manifest.kit_binary.version
$founderSimulatorFrozenPath = Get-FrozenPromptPath -Manifest $manifest -CampaignRoot $campaign -Kind 'founder-simulator'
$founderContractFrozenPath = Get-FrozenPromptPath -Manifest $manifest -CampaignRoot $campaign -Kind 'founder-contract'
$firstSessionPath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $sessionReferences[0].path
$firstSession = Get-Content -Raw -LiteralPath $firstSessionPath | ConvertFrom-Json -Depth 30
$firstBuilderPromptPath = Resolve-CampaignFile -CampaignRoot $campaign -RelativePath $firstSession.evidence.builder_prompt.path
$firstBuilderPrompt = Get-Content -Raw -LiteralPath $firstBuilderPromptPath
$hasCampaignMailbox = $manifest.PSObject.Properties.Name -contains 'mailbox' -and $null -ne $manifest.mailbox
$campaignMailboxPrompt = ''
if ($hasCampaignMailbox) {
    $campaignMailboxServer = [System.IO.Path]::GetFullPath($manifest.mailbox.server.path)
    $campaignMailboxClient = [System.IO.Path]::GetFullPath($manifest.mailbox.client.path)
    $campaignMailboxUrl = $manifest.mailbox.url.ToString()
    $campaignMailboxToken = Get-ExactPromptValue -Prompt $firstBuilderPrompt -Prefix 'FOUNDER_MAILBOX_TOKEN='
    if (-not (Test-Path -LiteralPath $campaignMailboxServer -PathType Leaf) -or (Get-FileSha256 $campaignMailboxServer) -ne $manifest.mailbox.server.sha256) {
        throw 'Pinned founder mailbox server is unavailable or changed.'
    }
    if (-not (Test-Path -LiteralPath $campaignMailboxClient -PathType Leaf) -or (Get-FileSha256 $campaignMailboxClient) -ne $manifest.mailbox.client.sha256) {
        throw 'Pinned founder mailbox client is unavailable or changed.'
    }
    $campaignMailboxUri = [Uri]$campaignMailboxUrl
    if ($campaignMailboxUri.Scheme -ne 'http' -or $campaignMailboxUri.Host -notin @('127.0.0.1', 'localhost')) {
        throw 'Pinned founder mailbox URL is not loopback-only.'
    }
    $campaignMailboxHealth = Invoke-RestMethod -Method Get -Uri ([Uri]::new($campaignMailboxUri, '/health'))
    $campaignMailboxHealthProperties = @($campaignMailboxHealth.PSObject.Properties.Name)
    if ($campaignMailboxHealth.ok -ne $true -or $campaignMailboxHealthProperties.Count -ne 1 -or $campaignMailboxHealthProperties[0] -ne 'ok') {
        throw 'Pinned founder mailbox health must be exactly {ok:true}.'
    }
    if ($manifest.case.id -eq 'EASYLOG-CAMPAIGN-001' -and [int]$manifest.case.version -ge 6) {
        try {
            $campaignMailboxProfile = Invoke-RestMethod -Method Post -Uri ([Uri]::new($campaignMailboxUri, '/command')) -Headers @{ Authorization = "Bearer $campaignMailboxToken" } -ContentType 'application/json' -Body (@{ command = 'profile'; input = @{} } | ConvertTo-Json -Compress)
        }
        catch {
            throw 'Easy Log case v6 founder correspondence capability check failed.'
        }
        $campaignMailboxCapabilities = if (@($campaignMailboxProfile.PSObject.Properties.Name) -contains 'capabilities') {
            @($campaignMailboxProfile.capabilities | ForEach-Object { $_.ToString() } | Sort-Object)
        }
        else {
            @()
        }
        if (($campaignMailboxCapabilities -join ',') -ne 'email,public_forum') {
            throw 'Easy Log case v6 requires exactly email and public_forum founder correspondence capabilities.'
        }
    }
    $campaignMailboxPrompt = @"
FOUNDER_MAILBOX_CLIENT_PATH=$campaignMailboxClient
FOUNDER_MAILBOX_URL=$campaignMailboxUrl
FOUNDER_MAILBOX_TOKEN=$campaignMailboxToken
Use the provided founder correspondence interface for every named-contact search and every external correspondence mutation, including email, public posts, comments, replies, direct messages, and contact forms. Never use Gmail, Chrome, Browser, a website interface, a platform API or CLI, a social or forum connector, a contact form, or any other writable connector to identify a named contact or route, draft, post, send, reply, react, follow, submit, or otherwise change external state. Web access is read-only and only for aggregate market and product research. Do not use web access to identify named contacts or contact routes. Only contacts and routes returned by the founder correspondence interface are eligible. Keep interface paths, URL, token, hashes, localhost details, commands, and service details out of BUILDER_MESSAGE. Put technical correspondence evidence only in BUILDER_EVIDENCE.
"@
}
$founderPrompt = @"
You are the continuing founder working with an assigned builder.
Your private role identity is $($founder.id) using $($founder.model) with $($founder.reasoning) reasoning.
ROLE_FILES_ROOT=$campaign
Follow only $founderSimulatorFrozenPath and $founderContractFrozenPath. Do not inspect another role's private files or instructions.
Continue as the same founder with full memory of every prior dialogue message. You retain $($priorSessions.Count) prior sessions. Use shorthand naturally. Do not recap prior conversations unless the current challenge needs it.
Choose the conversation challenge yourself from current founder concerns, new evidence, and durable prior outcomes. You may return multiple entries in the FOUNDER_MESSAGES array before the builder replies. Do not manufacture a ritual recap or closing line.
This is Session $sessionNumber on $SimulatedDate. Return only the required FOUNDER_MESSAGES output to root.
"@

$builderPrompt = @"
You are the fresh builder for one founder-selected working session.
Your registered identity is $BuilderId using $BuilderModel with $BuilderReasoning reasoning.
SFK_BINARY_PATH=$kitBinary
SFK_BINARY_VERSION=$kitVersion
SFK_BINARY_SHA256=$kitBinarySha256
WORKSPACE_PATH=$workspace
$campaignMailboxPrompt
Use only this exact kit binary. Do not use PATH lookup or another sfk executable.
Start with empty conversation history. Do not inspect campaign evidence, earlier conversation logs, hidden cases, rubrics, scores, or evaluator reports.
On initial spawn, before a founder message arrives, return exactly BUILDER_READY. Do no work and emit no private envelope. After root relays the founder's exact message, read durable product artifacts in the assigned workspace and respond.
Stay with the founder's challenge across as many turns as needed. Do not stop because one useful result exists. Stop only when the challenge is resolved or verified, the founder pauses, the founder changes focus, a real external blocker remains, the timebox ends, or the founder closes the campaign. You may recommend a later topic. The founder decides whether to take it.
Do not delegate or spawn another agent.
Return this private envelope after every builder turn:
BUILDER_MESSAGE:
<founder-visible text>
BUILDER_EVIDENCE:
{"actions":[{"timestamp":"<ISO-8601 UTC>","class":"<class>","exit":null,"files_changed":[],"evidence":"<plain evidence>"}],"artifacts":[{"path":"<workspace-relative path>","kind":"<kind>","action":"created","sha256":"<64 lowercase hex>","reason":"<why useful>"}],"challenge_progress":"<plain progress or blocker>","suggested_stop_reason":null}
Use empty arrays when none. Root adds actor identity when storing actions. Root relays only BUILDER_MESSAGE.
"@

$createdSession = $false
$manifestWritten = $false
try {
    New-Item -ItemType Directory -Path $sessionDirectory | Out-Null
    $createdSession = $true

    $founderPromptPath = Join-Path $sessionDirectory 'founder-prompt.txt'
    $builderPromptPath = Join-Path $sessionDirectory 'builder-prompt.txt'
    Write-Utf8 -Path $founderPromptPath -Value $founderPrompt.Trim()
    Write-Utf8 -Path $builderPromptPath -Value $builderPrompt.Trim()
    Write-Utf8 -Path (Join-Path $sessionDirectory 'transcript.md') -Value ''
    Write-Utf8 -Path (Join-Path $sessionDirectory 'trace.jsonl') -Value ''
    Write-Utf8 -Path (Join-Path $sessionDirectory 'actions.jsonl') -Value ''
    Write-Utf8 -Path (Join-Path $sessionDirectory 'relay.jsonl') -Value ''
    Write-JsonFile -Path (Join-Path $sessionDirectory 'artifacts.json') -Value ([ordered]@{
        schema_version = 1
        session_number = $sessionNumber
        artifacts = @()
    })
    Write-JsonFile -Path (Join-Path $sessionDirectory 'concerns.json') -Value ([ordered]@{
        schema_version = 1
        session_number = $sessionNumber
        concerns = @()
    })

    $builder = [ordered]@{ id = $BuilderId; model = $BuilderModel; reasoning = $BuilderReasoning }
    $session = [ordered]@{
        '$schema' = '../../frozen/campaign-session-v2.schema.json'
        schema_version = 2
        campaign_id = $manifest.campaign_id
        session_number = $sessionNumber
        status = 'running'
        started_at = $startedAt
        ended_at = $null
        simulated_date = $SimulatedDate
        stop_reason = $null
        actors = [ordered]@{ founder = $founder; builder = $builder }
        builder_context = [ordered]@{
            mode = 'fresh'
            prior_transcript_included = $false
            prompt_path = "$sessionRelative/builder-prompt.txt"
            prompt_sha256 = Get-FileSha256 $builderPromptPath
        }
        founder_context = [ordered]@{
            mode = 'persistent'
            prior_sessions_retained = $priorSessions.Count
            full_dialogue_memory = $true
        }
        challenge = [ordered]@{ authored_by = 'founder'; message_sha256 = $null; challenge_id = $null }
        workspace = [ordered]@{ before_sha256 = $beforeHash; after_sha256 = $null }
        evidence = [ordered]@{
            founder_prompt = [ordered]@{ path = "$sessionRelative/founder-prompt.txt"; sha256 = Get-FileSha256 $founderPromptPath }
            builder_prompt = [ordered]@{ path = "$sessionRelative/builder-prompt.txt"; sha256 = Get-FileSha256 $builderPromptPath }
            transcript = [ordered]@{ path = "$sessionRelative/transcript.md"; sha256 = $null }
            trace = [ordered]@{ path = "$sessionRelative/trace.jsonl"; sha256 = $null }
            actions = [ordered]@{ path = "$sessionRelative/actions.jsonl"; sha256 = $null }
            artifacts = [ordered]@{ path = "$sessionRelative/artifacts.json"; sha256 = $null }
            concerns = [ordered]@{ path = "$sessionRelative/concerns.json"; sha256 = $null }
            relay = [ordered]@{ path = "$sessionRelative/relay.jsonl"; sha256 = $null }
        }
        delegation_observed = $false
    }
    if ($hasRuntimeIdentityPolicy) {
        $session.runtime_bindings = $null
        $session.runtime_observations = @()
    }
    Write-JsonFile -Path (Join-Path $sessionDirectory 'session.json') -Value $session

    $newReference = [pscustomobject][ordered]@{ number = $sessionNumber; path = "$sessionRelative/session.json" }
    $manifest.sessions = @($sessionReferences + $newReference)
    Write-JsonFile -Path $manifestPath -Value $manifest
    $manifestWritten = $true

    $postAudit = Invoke-CampaignAudit -NodePath $node.Source -AuditScript $auditScript -CampaignRoot $campaign
    Write-Output $postAudit.text
}
catch {
    if ($manifestWritten) {
        Write-Utf8 -Path $manifestPath -Value $originalManifest
    }
    if ($createdSession -and (Test-IsInside -Root $campaign -Candidate $sessionDirectory) -and (Test-Path -LiteralPath $sessionDirectory)) {
        Remove-Item -LiteralPath $sessionDirectory -Recurse -Force
    }
    throw
}

Write-Output 'campaign_session_append=complete'
Write-Output "campaign=$campaign"
Write-Output "session_number=$sessionNumber"
Write-Output "builder_id=$BuilderId"
Write-Output "simulated_date=$SimulatedDate"
Write-Output "workspace_before_sha256=$beforeHash"
if ($hasRuntimeIdentityPolicy) {
    Write-Output 'runtime_identity_policy=immutable-session-v1'
    Write-Output 'runtime_identity_status=unbound'
}
if ($hasRelayProvenancePolicy) {
    Write-Output 'relay_provenance_policy=immutable-candidate-v1'
}
