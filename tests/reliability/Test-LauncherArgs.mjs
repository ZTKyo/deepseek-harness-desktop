import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const launcher = fileURLToPath(new URL('../../dsh-launcher.js', import.meta.url));
const expectedMobileArgs = [
  '--trusted-host', '100.120.3.29:3080',
  '--trusted-host', 'ai-office-windows.tailab0bb5.ts.net:3080',
];

for (const [bootMode, profileArgs] of [
  ['normal', []], ['safe', ['--profile', 'safe']], ['experimental', ['--profile', 'experimental']],
]) {
  for (const mobile of [false, true]) {
    test(`${bootMode} boot with ${mobile ? 'the mobile helper' : 'the portable layout'}`, () => {
      const folder = mkdtempSync(path.join(tmpdir(), 'dsh-launcher-argv-'));
      try {
        const launcherCopy = path.join(folder, 'dsh-launcher.js');
        const entry = path.join(folder, 'capture.cjs');
        const capture = path.join(folder, 'argv.json');
        copyFileSync(launcher, launcherCopy);
        writeFileSync(entry, "require('node:fs').writeFileSync(process.env.DSH_TEST_ARGV, JSON.stringify(process.argv.slice(2)));\n");
        if (mobile) writeFileSync(path.join(folder, 'dsh-vps-tunnel-loop.ps1'), '');

        const result = spawnSync(process.execPath, [launcherCopy, process.execPath, entry, '33123'], {
          env: { ...process.env, USERPROFILE: folder, DSH_BOOT_MODE: bootMode, DSH_TEST_ARGV: capture },
          encoding: 'utf8',
          timeout: 10000,
        });
        assert.ifError(result.error);
        assert.equal(result.status, 0, result.stderr);
        assert.deepEqual(JSON.parse(readFileSync(capture, 'utf8')), [
          ...profileArgs, 'web', '--port', '33123', '--no-open', ...(mobile ? expectedMobileArgs : []),
        ]);
      } finally {
        rmSync(folder, { recursive: true, force: true });
      }
    });
  }
}
