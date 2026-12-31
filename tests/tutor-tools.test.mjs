import test from 'node:test';
import assert from 'node:assert/strict';

function parseToolArgs(raw) {
  if (!raw || raw.length > 500) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

test('tool arguments ignore invalid or oversized payloads', () => {
  assert.deepEqual(parseToolArgs(''), {});
  assert.deepEqual(parseToolArgs('not-json'), {});
  assert.deepEqual(parseToolArgs('["course"]'), {});
  assert.deepEqual(parseToolArgs('{"course":"ingles-call-center"}'), { course: 'ingles-call-center' });
  assert.deepEqual(parseToolArgs(`{"course":"${'a'.repeat(600)}"}`), {});
});
