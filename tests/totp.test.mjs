import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

async function loadTs(relativePath) {
  const source = readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const dir = mkdtempSync(join(tmpdir(), 'hablacampus-'));
  const file = join(dir, relativePath.split('/').pop().replace(/\.ts$/, '.mjs'));
  writeFileSync(file, outputText);
  return import(pathToFileURL(file).href);
}

test('totp matches RFC 6238 SHA1 vectors', async () => {
  const totp = await loadTs('src/lib/totp.ts');
  const secret = totp.base32Encode(Buffer.from('12345678901234567890'));
  assert.equal(secret, 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
  assert.equal(totp.totpCode(secret, 59_000, 8), '94287082');
  assert.equal(totp.totpCode(secret, 1_111_111_109_000, 8), '07081804');
  assert.equal(totp.totpCode(secret, 1_111_111_111_000, 8), '14050471');
  assert.equal(totp.totpCode(secret, 1_234_567_890_000, 8), '89005924');
  assert.equal(totp.totpCode(secret, 2_000_000_000_000, 8), '69279037');
});

test('totp secrets encrypt and reject reused codes', async () => {
  process.env.NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET || 'test-nextauth-secret';
  const totp = await loadTs('src/lib/totp.ts');
  const secret = totp.generateTotpSecret();
  const packed = totp.encryptTotpSecret(secret);
  assert.equal(totp.decryptTotpSecret(packed), secret);
  assert.equal(packed.includes(secret), false);
  const at = 1_700_000_000_000;
  const code = totp.totpCode(secret, at);
  const counter = totp.matchTotp(secret, code, null, at);
  assert.equal(typeof counter, 'number');
  assert.equal(totp.matchTotp(secret, code, counter, at), null);
});

test('otpauth qr svg is generated without a third-party package', async () => {
  const qr = await loadTs('src/lib/qr.ts');
  const svg = qr.qrSvg('otpauth://totp/HablaCampus:estudiante@hablacampus.demo?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&issuer=HablaCampus');
  assert.match(svg, /^<svg /);
  assert.match(svg, /<path /);
});
