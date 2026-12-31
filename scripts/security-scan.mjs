const base = process.env.SCAN_URL || 'http://127.0.0.1:3000';

async function check(name, fn) {
  try {
    await fn();
    console.log(`PASS ${name}`);
    return true;
  } catch (error) {
    console.error(`FAIL ${name}: ${error instanceof Error ? error.message : error}`);
    return false;
  }
}

const results = [];

results.push(await check('security headers', async () => {
  const res = await fetch(base);
  if (res.headers.get('x-frame-options') !== 'DENY') throw new Error('missing frame guard');
  if (res.headers.get('x-content-type-options') !== 'nosniff') throw new Error('missing nosniff');
}));

results.push(await check('admin api rejects anonymous users', async () => {
  const res = await fetch(`${base}/api/admin/users`);
  if (res.status !== 401) throw new Error(`status ${res.status}`);
}));

results.push(await check('student pages redirect without session', async () => {
  const res = await fetch(`${base}/app`, { redirect: 'manual' });
  if (![302, 303, 307].includes(res.status)) throw new Error(`status ${res.status}`);
}));

results.push(await check('public register is closed', async () => {
  const page = await fetch(`${base}/register`, { redirect: 'manual' });
  if (![302, 303, 307, 308].includes(page.status)) throw new Error(`page status ${page.status}`);
  const res = await fetch(`${base}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base, 'Sec-Fetch-Site': 'same-origin' },
    body: JSON.stringify({ name: 'X', email: 'x@example.com', password: 'CampusAdmin#2026', confirmPassword: 'CampusAdmin#2026' }),
  });
  if (res.status !== 403) throw new Error(`status ${res.status}`);
}));

results.push(await check('password change rejects anonymous users', async () => {
  const res = await fetch(`${base}/api/account/password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base, 'Sec-Fetch-Site': 'same-origin' },
    body: JSON.stringify({ currentPassword: 'x', newPassword: 'CampusAdmin#2026', confirmPassword: 'CampusAdmin#2026' }),
  });
  if (res.status !== 401) throw new Error(`status ${res.status}`);
}));

results.push(await check('content upload rejects anonymous users', async () => {
  const res = await fetch(`${base}/api/admin/contents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base, 'Sec-Fetch-Site': 'same-origin' },
    body: JSON.stringify({ moduleId: 'x', title: 'Lección', body: 'Texto' }),
  });
  if (res.status !== 401) throw new Error(`status ${res.status}`);
}));

results.push(await check('tutor rejects anonymous users', async () => {
  const res = await fetch(`${base}/api/tutor`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base, 'Sec-Fetch-Site': 'same-origin' },
    body: JSON.stringify({ question: 'Hola' }),
  });
  if (res.status !== 401) throw new Error(`status ${res.status}`);
}));

results.push(await check('exam submit rejects anonymous users', async () => {
  const res = await fetch(`${base}/api/exams/demo/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base, 'Sec-Fetch-Site': 'same-origin' },
    body: JSON.stringify({ answers: {} }),
  });
  if (res.status !== 401) throw new Error(`status ${res.status}`);
}));

if (results.some((item) => !item)) process.exit(1);
console.log('Security scan passed');
