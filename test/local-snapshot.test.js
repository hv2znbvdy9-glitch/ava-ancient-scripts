const test = require('node:test');
const assert = require('node:assert/strict');
const { collectLocalSnapshot } = require('../lib/local-snapshot');

const now = () => new Date('2026-12-22T10:00:00.000Z');

test('unsupported platforms return a dated unknown snapshot without querying', () => {
  let queried = false;
  const snapshot = collectLocalSnapshot({
    platform: 'linux',
    now,
    query: () => { queried = true; }
  });

  assert.equal(queried, false);
  assert.deepEqual(snapshot, {
    collectedAt: '2026-12-22T10:00:00.000Z',
    source: 'local-unsupported-platform',
    defender: { status: 'unknown' },
    firewall: { status: 'unknown', profiles: [] }
  });
});

test('Windows measurements include known statuses and per-profile results', () => {
  const snapshot = collectLocalSnapshot({
    platform: 'win32',
    now,
    query: () => JSON.stringify({
      defenderStatus: 'enabled',
      profiles: [
        { name: 'Domain', status: 'enabled' },
        { name: 'Public', status: 'disabled' }
      ]
    })
  });

  assert.equal(snapshot.source, 'local-windows-powershell');
  assert.equal(snapshot.defender.status, 'enabled');
  assert.equal(snapshot.firewall.status, 'mixed');
  assert.deepEqual(snapshot.firewall.profiles, [
    { name: 'Domain', status: 'enabled' },
    { name: 'Public', status: 'disabled' }
  ]);
});

test('missing or invalid Windows measurements remain unknown', () => {
  const missing = collectLocalSnapshot({
    platform: 'win32',
    now,
    query: () => JSON.stringify({
      defenderStatus: 'unexpected',
      profiles: [{ name: 'Domain' }]
    })
  });
  const failed = collectLocalSnapshot({
    platform: 'win32',
    now,
    query: () => { throw new Error('query failed'); }
  });

  assert.equal(missing.defender.status, 'unknown');
  assert.equal(missing.firewall.status, 'unknown');
  assert.equal(missing.firewall.profiles[0].status, 'unknown');
  assert.equal(failed.defender.status, 'unknown');
  assert.equal(failed.firewall.status, 'unknown');
});

test('a firewall summary cannot claim a status without complete profile measurements', () => {
  const snapshot = collectLocalSnapshot({
    platform: 'win32',
    now,
    query: () => JSON.stringify({ firewallStatus: 'enabled', profiles: [] })
  });

  assert.equal(snapshot.firewall.status, 'unknown');
});
