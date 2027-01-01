import test from 'node:test';
import assert from 'node:assert/strict';

function safeContentUrl(value) {
  if (typeof value !== 'string') return null;
  let parsed;
  try { parsed = new URL(value.trim()); } catch { return null; }
  if (parsed.protocol !== 'https:') return null;
  const host = parsed.hostname.toLowerCase();
  const allowed = ['youtube.com', 'www.youtube.com', 'youtu.be', 'zoom.us'];
  if (!allowed.some((item) => host === item || host.endsWith(`.${item}`))) return null;
  return parsed.toString();
}

function passwordIssues(password) {
  const issues = [];
  if (password.length < 10) issues.push('short');
  if (!/[A-Z]/.test(password)) issues.push('upper');
  if (!/[a-z]/.test(password)) issues.push('lower');
  if (!/[0-9]/.test(password)) issues.push('digit');
  return issues;
}

test('rejects javascript and unknown content hosts', () => {
  assert.equal(safeContentUrl('javascript:alert(1)'), null);
  assert.equal(safeContentUrl('https://evil.example/video'), null);
  assert.equal(safeContentUrl('http://youtube.com/watch?v=1'), null);
  assert.ok(safeContentUrl('https://www.youtube.com/watch?v=0HhKqgCcLDE'));
});

test('requires a stronger demo password', () => {
  assert.ok(passwordIssues('short').length > 0);
  assert.equal(passwordIssues('CampusAdmin#2026').length, 0);
});
