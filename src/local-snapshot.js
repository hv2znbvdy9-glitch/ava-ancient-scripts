const { execFileSync } = require('node:child_process');

const POWERSHELL_QUERY = [
  "$ErrorActionPreference = 'Stop'",
  "$defenderStatus = 'unknown'",
  "try {",
  '  $status = Get-MpComputerStatus -ErrorAction Stop',
  '  if ($null -ne $status -and $null -ne $status.AntivirusEnabled) {',
  "    if ([bool]$status.AntivirusEnabled) { $defenderStatus = 'enabled' } else { $defenderStatus = 'disabled' }",
  '  }',
  '} catch {}',
  '$profiles = @()',
  'try {',
  '  $profiles = @(Get-NetFirewallProfile -PolicyStore ActiveStore -ErrorAction Stop | ForEach-Object {',
  "    $profileStatus = 'unknown'",
  '    if ($null -ne $_.Enabled) {',
  "      if ([bool]$_.Enabled) { $profileStatus = 'enabled' } else { $profileStatus = 'disabled' }",
  '    }',
  '    [PSCustomObject]@{ name = [string]$_.Name; status = $profileStatus }',
  '  })',
  '} catch {}',
  '[PSCustomObject]@{ defenderStatus = $defenderStatus; profiles = @($profiles) } | ConvertTo-Json -Compress -Depth 4'
].join('\n');

function runPowerShell() {
  return execFileSync('powershell.exe', [
    '-NoLogo',
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    POWERSHELL_QUERY
  ], {
    encoding: 'utf8',
    timeout: 5000,
    maxBuffer: 1024 * 1024,
    windowsHide: true
  });
}

function knownStatus(value) {
  return ['enabled', 'disabled'].includes(value) ? value : 'unknown';
}

function collectLocalSnapshot({
  platform = process.platform,
  now = () => new Date(),
  query = runPowerShell
} = {}) {
  const collectedAt = now().toISOString();
  const snapshot = {
    collectedAt,
    source: platform === 'win32' ? 'local-windows-powershell' : 'local-unsupported-platform',
    defender: { status: 'unknown' },
    firewall: { status: 'unknown', profiles: [] }
  };

  if (platform !== 'win32') {
    return snapshot;
  }

  try {
    const result = JSON.parse(query());
    snapshot.defender.status = knownStatus(result.defenderStatus);

    if (Array.isArray(result.profiles) && result.profiles.length > 0) {
      const profiles = result.profiles.map((profile) => ({
        name: profile && typeof profile.name === 'string' ? profile.name : '',
        status: knownStatus(profile && profile.status)
      }));
      snapshot.firewall.profiles = profiles.filter((profile) => profile.name);
      if (profiles.every((profile) => profile.name && profile.status !== 'unknown')) {
        const statuses = new Set(profiles.map((profile) => profile.status));
        snapshot.firewall.status = statuses.size === 1 ? profiles[0].status : 'mixed';
      }
    }
  } catch {
    // Keep unavailable measurements unknown when the local query fails.
  }

  return snapshot;
}

module.exports = { collectLocalSnapshot };
