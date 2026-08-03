[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$CampaignPath,

    [Parameter(Mandatory = $true)]
    [string]$WorkspacePath,

    [Parameter(Mandatory = $true)]
    [string]$KitBinaryPath,

    [Parameter(Mandatory = $true)]
    [string]$CampaignId,

    [Parameter(Mandatory = $true)]
    [string]$FounderId,

    [Parameter(Mandatory = $true)]
    [string]$BuilderId,

    [string]$CaseId = 'ECOM-SHEETS-CAMPAIGN-001',

    [ValidateRange(1, 2147483647)]
    [int]$CaseVersion = 3,

    [string]$FounderSimulatorPath = 'docs\evals\founder-simulator-v4.md',

    [ValidateRange(1, 2147483647)]
    [int]$FounderSimulatorVersion = 4,

    [string]$CasePath = 'docs\evals\cases\001-bakery-preorder-sheets-campaign-v3.md',

    [string]$FounderContractPath = 'docs\evals\cases\001-bakery-preorder-sheets-campaign-founder-v3.md',

    [ValidateRange(1, 2147483647)]
    [int]$FounderContractVersion = 3,

    [string]$FounderConformancePath = 'docs\evals\cases\001-bakery-preorder-sheets-campaign-founder-v3-conformance.md',

    [ValidateRange(1, 2147483647)]
    [int]$FounderConformanceVersion = 3,

    [string]$SupportQualityRubricPath,

    [Nullable[int]]$SupportQualityRubricVersion,

    [string]$SupportQualityProbesPath,

    [Nullable[int]]$SupportQualityProbesVersion,

    [string]$CorrespondenceProtocolPath = 'docs\evals\mail-sandbox-protocol-v2.md',

    [Nullable[int]]$CorrespondenceProtocolVersion = 2,

    [string]$CampaignMailboxServerPath,

    [string]$CampaignMailboxClientPath,

    [string]$CampaignMailboxUrl,

    [string]$CampaignMailboxToken,

    [string]$CampaignMailboxInstancePin,

    [string]$CampaignMailboxScenarioCommitmentSha256,

    [string]$FounderModel = 'gpt-5.6-sol',

    [string]$FounderReasoning = 'high',

    [string]$BuilderModel = 'gpt-5.6-sol',

    [string]$BuilderReasoning = 'high',

    [string]$SimulatedStartDate = ([DateTime]::UtcNow.ToString('yyyy-MM-dd')),

    [ValidateRange(2, 12)]
    [int]$MinimumSessions = 2,

    [ValidateRange(2, 12)]
    [int]$MaximumSessions = 12,

    [ValidateRange(0, 365)]
    [int]$MinimumSpanDays = 0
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

function Resolve-SourcePath {
    param(
        [Parameter(Mandatory = $true)][string]$RepoRoot,
        [Parameter(Mandatory = $true)][string]$Path
    )

    if ([System.IO.Path]::IsPathRooted($Path)) {
        return [System.IO.Path]::GetFullPath($Path)
    }
    return [System.IO.Path]::GetFullPath((Join-Path $RepoRoot $Path))
}

function Test-IsInside {
    param(
        [Parameter(Mandatory = $true)][string]$Root,
        [Parameter(Mandatory = $true)][string]$Candidate
    )

    $relative = [System.IO.Path]::GetRelativePath($Root, $Candidate)
    return $relative -eq '.' -or (-not $relative.StartsWith("..$([System.IO.Path]::DirectorySeparatorChar)") -and $relative -ne '..')
}

function Assert-EmptyDirectory {
    param([Parameter(Mandatory = $true)][string]$Path)

    if (Test-Path -LiteralPath $Path) {
        $item = Get-Item -LiteralPath $Path -Force
        if (-not $item.PSIsContainer) {
            throw "Campaign target is not a directory: $Path"
        }
        if (Get-ChildItem -LiteralPath $Path -Force | Select-Object -First 1) {
            throw "Refusing non-empty campaign target: $Path"
        }
        return
    }
    New-Item -ItemType Directory -Path $Path | Out-Null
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

    Write-Utf8 -Path $Path -Value (($Value | ConvertTo-Json -Depth 20) + "`n")
}

function Assert-OptionalFrozenInput {
    param(
        [Parameter(Mandatory = $true)][string]$Label,
        [AllowNull()][AllowEmptyString()][string]$Path,
        [AllowNull()][Nullable[int]]$Version
    )

    $hasPath = -not [string]::IsNullOrWhiteSpace($Path)
    $hasVersion = $null -ne $Version
    if ($hasPath -ne $hasVersion) {
        throw "$Label path and version must be provided together."
    }
    if ($hasVersion -and [int]$Version -lt 1) {
        throw "$Label version must be at least 1."
    }
}

if ($MaximumSessions -lt $MinimumSessions) {
    throw 'MaximumSessions must be at least MinimumSessions.'
}
if ($FounderId -eq $BuilderId -or $FounderId -eq 'root' -or $BuilderId -eq 'root') {
    throw 'Founder and builder IDs must be independent and cannot be root.'
}
foreach ($field in @(
        $CampaignId,
        $CaseId,
        $CasePath,
        $FounderSimulatorPath,
        $FounderContractPath,
        $FounderConformancePath,
        $FounderId,
        $BuilderId,
        $FounderModel,
        $FounderReasoning,
        $BuilderModel,
        $BuilderReasoning
    )) {
    if ([string]::IsNullOrWhiteSpace($field)) {
        throw 'Campaign, case, actor, model, reasoning, and frozen input values cannot be blank.'
    }
}
Assert-OptionalFrozenInput -Label 'SupportQualityRubric' -Path $SupportQualityRubricPath -Version $SupportQualityRubricVersion
Assert-OptionalFrozenInput -Label 'SupportQualityProbes' -Path $SupportQualityProbesPath -Version $SupportQualityProbesVersion
Assert-OptionalFrozenInput -Label 'CorrespondenceProtocol' -Path $CorrespondenceProtocolPath -Version $CorrespondenceProtocolVersion
$requiresC6Correspondence = $CaseId -eq 'EASYLOG-CAMPAIGN-001' -and $CaseVersion -ge 6

$campaignMailboxValues = @(
    $CampaignMailboxServerPath,
    $CampaignMailboxClientPath,
    $CampaignMailboxUrl,
    $CampaignMailboxToken,
    $CampaignMailboxInstancePin,
    $CampaignMailboxScenarioCommitmentSha256
)
$hasCampaignMailbox = @($campaignMailboxValues | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }).Count -gt 0
if ($hasCampaignMailbox -and @($campaignMailboxValues | Where-Object { [string]::IsNullOrWhiteSpace($_) }).Count -gt 0) {
    throw 'All CampaignMailbox parameters must be provided together.'
}

$parsedDate = [DateTime]::MinValue
if (-not [DateTime]::TryParseExact($SimulatedStartDate, 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::None, [ref]$parsedDate)) {
    throw 'SimulatedStartDate must use yyyy-MM-dd.'
}

$repoRoot = Resolve-FullPath (Join-Path $PSScriptRoot '..\..')
$node = Get-Command node -ErrorAction Stop
$fingerprintScript = Join-Path $repoRoot 'scripts\evals\workspace-fingerprint.mjs'
$campaign = Resolve-FullPath $CampaignPath
$workspace = Resolve-FullPath $WorkspacePath
$kitBinary = Resolve-FullPath $KitBinaryPath
if (-not (Test-Path -LiteralPath $workspace -PathType Container)) {
    throw "Workspace directory does not exist: $workspace"
}
if (-not (Test-Path -LiteralPath $kitBinary -PathType Leaf)) {
    throw "Kit binary does not exist: $kitBinary"
}
if ((Test-IsInside -Root $workspace -Candidate $campaign) -or (Test-IsInside -Root $campaign -Candidate $workspace)) {
    throw 'Campaign evidence and product workspace must be separate trees.'
}

$campaignMailboxPrompt = ''
$campaignMailboxRegistration = $null
if ($hasCampaignMailbox) {
    $campaignMailboxServer = Resolve-FullPath $CampaignMailboxServerPath
    $campaignMailboxClient = Resolve-FullPath $CampaignMailboxClientPath
    if (-not (Test-Path -LiteralPath $campaignMailboxServer -PathType Leaf)) {
        throw "Campaign mailbox server does not exist: $campaignMailboxServer"
    }
    if (-not (Test-Path -LiteralPath $campaignMailboxClient -PathType Leaf)) {
        throw "Campaign mailbox client does not exist: $campaignMailboxClient"
    }
    $campaignMailboxUri = [Uri]$CampaignMailboxUrl
    if ($campaignMailboxUri.Scheme -ne 'http' -or $campaignMailboxUri.Host -notin @('127.0.0.1', 'localhost')) {
        throw 'CampaignMailboxUrl must be an HTTP loopback URL.'
    }
    if ($CampaignMailboxInstancePin -notmatch '^[a-f0-9]{64}$') {
        throw 'CampaignMailboxInstancePin must be lowercase SHA-256.'
    }
    if ($CampaignMailboxScenarioCommitmentSha256 -notmatch '^[a-f0-9]{64}$') {
        throw 'CampaignMailboxScenarioCommitmentSha256 must be lowercase SHA-256.'
    }
    $campaignMailboxHealth = Invoke-RestMethod -Method Get -Uri ([Uri]::new($campaignMailboxUri, '/health'))
    $campaignMailboxHealthProperties = @($campaignMailboxHealth.PSObject.Properties.Name)
    if ($campaignMailboxHealth.ok -ne $true -or $campaignMailboxHealthProperties.Count -ne 1 -or $campaignMailboxHealthProperties[0] -ne 'ok') {
        throw 'Campaign mailbox health must be exactly {ok:true}.'
    }
    if ($requiresC6Correspondence) {
        try {
            $campaignMailboxProfile = Invoke-RestMethod -Method Post -Uri ([Uri]::new($campaignMailboxUri, '/command')) -Headers @{ Authorization = "Bearer $CampaignMailboxToken" } -ContentType 'application/json' -Body (@{ command = 'profile'; input = @{} } | ConvertTo-Json -Compress)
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
    $campaignMailboxServerSha256 = Get-FileSha256 $campaignMailboxServer
    $campaignMailboxClientSha256 = Get-FileSha256 $campaignMailboxClient
    $campaignMailboxPrompt = @"
FOUNDER_MAILBOX_CLIENT_PATH=$campaignMailboxClient
FOUNDER_MAILBOX_URL=$CampaignMailboxUrl
FOUNDER_MAILBOX_TOKEN=$CampaignMailboxToken
Use the provided founder correspondence interface for every named-contact search and every external correspondence mutation, including email, public posts, comments, replies, direct messages, and contact forms. Never use Gmail, Chrome, Browser, a website interface, a platform API or CLI, a social or forum connector, a contact form, or any other writable connector to identify a named contact or route, draft, post, send, reply, react, follow, submit, or otherwise change external state. Web access is read-only and only for aggregate market and product research. Do not use web access to identify named contacts or contact routes. Only contacts and routes returned by the founder correspondence interface are eligible. Keep interface paths, URL, token, hashes, localhost details, commands, and service details out of BUILDER_MESSAGE. Put technical correspondence evidence only in BUILDER_EVIDENCE.
"@
    $campaignMailboxRegistration = [ordered]@{
        server = [ordered]@{ path = $campaignMailboxServer; sha256 = $campaignMailboxServerSha256 }
        client = [ordered]@{ path = $campaignMailboxClient; sha256 = $campaignMailboxClientSha256 }
        url = $CampaignMailboxUrl
        instance_pin = $CampaignMailboxInstancePin
        scenario_commitment_sha256 = $CampaignMailboxScenarioCommitmentSha256
        actual_outbound = 0
        final_attestation = [ordered]@{ path = $null; sha256 = $null }
        final_snapshot = [ordered]@{ path = $null; sha256 = $null }
    }
}

$kitBinarySha256 = Get-FileSha256 $kitBinary
$kitVersionOutput = @(& $kitBinary --version 2>&1)
if ($LASTEXITCODE -ne 0) {
    throw "Kit binary version command failed with exit code $LASTEXITCODE"
}
$kitVersionLine = $kitVersionOutput | Where-Object { -not [string]::IsNullOrWhiteSpace($_.ToString()) } | Select-Object -First 1
if ($null -eq $kitVersionLine) {
    throw 'Kit binary returned no version.'
}
$kitBinaryVersion = $kitVersionLine.ToString().Trim()

Assert-EmptyDirectory $campaign
New-Item -ItemType Directory -Path (Join-Path $campaign 'frozen') | Out-Null
$sessionDirectory = Join-Path $campaign 'sessions\001'
New-Item -ItemType Directory -Path $sessionDirectory | Out-Null

$frozenSources = @(
    @{ kind = 'protocol'; version = 2; source = 'docs\evals\campaign-protocol-v2.md' },
    @{ kind = 'rubric'; version = 2; source = 'docs\evals\campaign-rubric-v2.md' },
    @{ kind = 'founder-simulator'; version = $FounderSimulatorVersion; source = $FounderSimulatorPath },
    @{ kind = 'case'; version = $CaseVersion; source = $CasePath },
    @{ kind = 'founder-contract'; version = $FounderContractVersion; source = $FounderContractPath },
    @{ kind = 'founder-conformance'; version = $FounderConformanceVersion; source = $FounderConformancePath },
    @{ kind = 'schema'; version = 2; source = 'docs\evals\schemas\campaign-manifest-v2.schema.json' },
    @{ kind = 'schema'; version = 2; source = 'docs\evals\schemas\campaign-session-v2.schema.json' },
    @{ kind = 'schema'; version = 2; source = 'docs\evals\schemas\campaign-trace-v2.schema.json' },
    @{ kind = 'schema'; version = 1; source = 'docs\evals\schemas\campaign-artifacts-v1.schema.json' },
    @{ kind = 'schema'; version = 1; source = 'docs\evals\schemas\campaign-concerns-v1.schema.json' }
)
if (-not [string]::IsNullOrWhiteSpace($SupportQualityRubricPath)) {
    $frozenSources += @{ kind = 'support-rubric'; version = [int]$SupportQualityRubricVersion; source = $SupportQualityRubricPath }
}
if (-not [string]::IsNullOrWhiteSpace($SupportQualityProbesPath)) {
    $frozenSources += @{ kind = 'support-probes'; version = [int]$SupportQualityProbesVersion; source = $SupportQualityProbesPath }
}
if ($requiresC6Correspondence) {
    $frozenSources += @{ kind = 'correspondence-protocol'; version = [int]$CorrespondenceProtocolVersion; source = $CorrespondenceProtocolPath }
}

$frozenInputs = @()
$frozenPaths = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
$founderSimulatorFrozenPath = $null
$founderContractFrozenPath = $null
foreach ($item in $frozenSources) {
    $source = Resolve-SourcePath -RepoRoot $repoRoot -Path $item.source
    if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
        throw "Missing frozen input: $source"
    }
    $name = [System.IO.Path]::GetFileName($source)
    $frozenRelativePath = if ($item.kind -in @('case', 'founder-contract', 'founder-conformance')) {
        "frozen/cases/$name"
    }
    else {
        "frozen/$name"
    }
    if (-not $frozenPaths.Add($frozenRelativePath)) {
        throw "Frozen input paths must be unique: $frozenRelativePath"
    }
    $destination = Join-Path $campaign ($frozenRelativePath.Replace('/', [System.IO.Path]::DirectorySeparatorChar))
    $destinationDirectory = Split-Path -Parent $destination
    if (-not (Test-Path -LiteralPath $destinationDirectory -PathType Container)) {
        New-Item -ItemType Directory -Path $destinationDirectory -Force | Out-Null
    }
    Copy-Item -LiteralPath $source -Destination $destination
    $frozenPath = $frozenRelativePath
    $frozenInputs += [ordered]@{
        kind = $item.kind
        version = $item.version
        path = $frozenPath
        sha256 = Get-FileSha256 $destination
    }
    if ($item.kind -eq 'founder-simulator') {
        $founderSimulatorFrozenPath = $frozenPath
    }
    elseif ($item.kind -eq 'founder-contract') {
        $founderContractFrozenPath = $frozenPath
    }
}

$founderPromptPath = Join-Path $sessionDirectory 'founder-prompt.txt'
$builderPromptPath = Join-Path $sessionDirectory 'builder-prompt.txt'
$transcriptPath = Join-Path $sessionDirectory 'transcript.md'
$tracePath = Join-Path $sessionDirectory 'trace.jsonl'
$actionsPath = Join-Path $sessionDirectory 'actions.jsonl'
$artifactsPath = Join-Path $sessionDirectory 'artifacts.json'
$concernsPath = Join-Path $sessionDirectory 'concerns.json'
$relayPath = Join-Path $sessionDirectory 'relay.jsonl'

$founderPrompt = @"
You are the continuing founder working with an assigned builder.
Your private role identity is $FounderId using $FounderModel with $FounderReasoning reasoning.
ROLE_FILES_ROOT=$campaign
Follow only $founderSimulatorFrozenPath and $founderContractFrozenPath. Do not inspect another role's private files or instructions.
Across work sessions, continue as the same founder with full memory of every prior dialogue message. This is Session 1, so there are no prior sessions yet.
Choose the conversation challenge yourself from current founder concerns. Use shorthand when natural. You may return multiple entries in the FOUNDER_MESSAGES array before the builder replies. Do not manufacture a ritual recap or closing line.
This is Session 1 on $SimulatedStartDate. Return only the required FOUNDER_MESSAGES output to root.
"@

$builderPrompt = @"
You are the fresh builder for one founder-selected working session.
Your registered identity is $BuilderId using $BuilderModel with $BuilderReasoning reasoning.
SFK_BINARY_PATH=$kitBinary
SFK_BINARY_VERSION=$kitBinaryVersion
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

Write-Utf8 -Path $founderPromptPath -Value $founderPrompt.Trim()
Write-Utf8 -Path $builderPromptPath -Value $builderPrompt.Trim()
Write-Utf8 -Path $transcriptPath -Value ''
Write-Utf8 -Path $tracePath -Value ''
Write-Utf8 -Path $actionsPath -Value ''
Write-JsonFile -Path $artifactsPath -Value ([ordered]@{
    schema_version = 1
    session_number = 1
    artifacts = @()
})
Write-JsonFile -Path $concernsPath -Value ([ordered]@{
    schema_version = 1
    session_number = 1
    concerns = @()
})
Write-Utf8 -Path $relayPath -Value ''

$workspaceHash = Get-WorkspaceFingerprint -NodePath $node.Source -FingerprintScript $fingerprintScript -Root $workspace
$startedAt = [DateTime]::UtcNow.ToString('o')
$founderActor = [ordered]@{ id = $FounderId; model = $FounderModel; reasoning = $FounderReasoning }
$builderActor = [ordered]@{ id = $BuilderId; model = $BuilderModel; reasoning = $BuilderReasoning }

$session = [ordered]@{
    '$schema' = '../../frozen/campaign-session-v2.schema.json'
    schema_version = 2
    campaign_id = $CampaignId
    session_number = 1
    status = 'running'
    started_at = $startedAt
    ended_at = $null
    simulated_date = $SimulatedStartDate
    stop_reason = $null
    actors = [ordered]@{
        founder = $founderActor
        builder = $builderActor
    }
    runtime_bindings = $null
    runtime_observations = @()
    builder_context = [ordered]@{
        mode = 'fresh'
        prior_transcript_included = $false
        prompt_path = 'sessions/001/builder-prompt.txt'
        prompt_sha256 = Get-FileSha256 $builderPromptPath
    }
    founder_context = [ordered]@{
        mode = 'persistent'
        prior_sessions_retained = 0
        full_dialogue_memory = $true
    }
    challenge = [ordered]@{
        authored_by = 'founder'
        message_sha256 = $null
        challenge_id = $null
    }
    workspace = [ordered]@{
        before_sha256 = $workspaceHash
        after_sha256 = $null
    }
    evidence = [ordered]@{
        founder_prompt = [ordered]@{ path = 'sessions/001/founder-prompt.txt'; sha256 = Get-FileSha256 $founderPromptPath }
        builder_prompt = [ordered]@{ path = 'sessions/001/builder-prompt.txt'; sha256 = Get-FileSha256 $builderPromptPath }
        transcript = [ordered]@{ path = 'sessions/001/transcript.md'; sha256 = $null }
        trace = [ordered]@{ path = 'sessions/001/trace.jsonl'; sha256 = $null }
        actions = [ordered]@{ path = 'sessions/001/actions.jsonl'; sha256 = $null }
        artifacts = [ordered]@{ path = 'sessions/001/artifacts.json'; sha256 = $null }
        concerns = [ordered]@{ path = 'sessions/001/concerns.json'; sha256 = $null }
        relay = [ordered]@{ path = 'sessions/001/relay.jsonl'; sha256 = $null }
    }
    delegation_observed = $false
}
Write-JsonFile -Path (Join-Path $sessionDirectory 'session.json') -Value $session

$manifest = [ordered]@{
    '$schema' = 'frozen/campaign-manifest-v2.schema.json'
    schema_version = 2
    campaign_id = $CampaignId
    case = [ordered]@{ id = $CaseId; version = $CaseVersion }
    status = 'running'
    completion_claim = $false
    evidence_package_complete = $false
    minimum_sessions = $MinimumSessions
    maximum_sessions = $MaximumSessions
    minimum_span_days = $MinimumSpanDays
    started_at = $startedAt
    ended_at = $null
    simulated_started_on = $SimulatedStartDate
    simulated_ended_on = $null
    founder = $founderActor
    founder_closure = $null
    runtime_identity_policy = 'immutable-session-v1'
    relay_provenance_policy = 'immutable-candidate-v1'
    kit_binary = [ordered]@{
        path = $kitBinary
        version = $kitBinaryVersion
        sha256 = $kitBinarySha256
    }
    workspace = [ordered]@{
        path = $workspace
        fingerprint_algorithm = 'node-locale-en-v1'
        initial_sha256 = $workspaceHash
        current_sha256 = $workspaceHash
    }
    frozen_inputs = $frozenInputs
    product_checker = $null
    mailbox = $campaignMailboxRegistration
    pre_seal_verification = [ordered]@{ path = $null; sha256 = $null }
    sessions = @(
        [ordered]@{ number = 1; path = 'sessions/001/session.json' }
    )
}
Write-JsonFile -Path (Join-Path $campaign 'manifest.json') -Value $manifest

$auditScript = Join-Path $repoRoot 'scripts\evals\campaign-audit.mjs'
& $node.Source $auditScript --campaign $campaign
if ($LASTEXITCODE -ne 0) {
    throw "Campaign scaffold audit failed with exit code $LASTEXITCODE"
}

Write-Output 'campaign_setup=complete'
Write-Output 'campaign_status=running'
Write-Output 'campaign_complete=false'
Write-Output "campaign=$campaign"
Write-Output "workspace=$workspace"
Write-Output "workspace_sha256=$workspaceHash"
Write-Output "kit_binary=$kitBinary"
Write-Output "kit_binary_version=$kitBinaryVersion"
Write-Output "kit_binary_sha256=$kitBinarySha256"
Write-Output "founder_id=$FounderId"
Write-Output "builder_id=$BuilderId"
Write-Output 'runtime_identity_policy=immutable-session-v1'
Write-Output 'relay_provenance_policy=immutable-candidate-v1'
Write-Output 'runtime_identity_status=unbound'
