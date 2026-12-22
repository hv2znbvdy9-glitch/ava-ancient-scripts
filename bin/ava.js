#!/usr/bin/env node

const { collectLocalSnapshot } = require('../src/local-snapshot');

if (process.argv.length !== 3 || process.argv[2] !== '--safe-local-node') {
  console.error('Usage: ava --safe-local-node');
  process.exitCode = 2;
} else {
  console.log(JSON.stringify(collectLocalSnapshot(), null, 2));
}
