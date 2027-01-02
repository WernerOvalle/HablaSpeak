import { createHmac } from 'node:crypto';

const base = process.env.SCAN_URL || 'http://127.0.0.1:3000';
const adminEmail = process.env.ADMIN_EMAIL || 'admin@hablacampus.demo';
const adminPassword = process.env.ADMIN_PASSWORD || 'CampusAdmin#2026!';
const studentEmail = process.env.STUDENT_EMAIL || 'estudiante@hablacampus.demo';
const studentPassword = process.env.STUDENT_PASSWORD || 'CampusStudent#2026!';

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

function cookieJar() {
  const cookies = new Map();
  return {
    store(res) {
      const lines = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
      for (const line of lines) {
        const pair = line.split(';')[0];
        const eq = pair.indexOf('=');
        if (eq > 0) cookies.set(pair.slice(0, eq), pair.slice(eq + 1));
      }
    },
    header() {
      return [...cookies.entries()].map(([key, value]) => `${key}=${value}`).join('; ');
    },
  };
}

function hotp(secret, counter) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = secret.toUpperCase().replace(/=+$/g, '').replace(/\s+/g, '');
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (const char of clean) {
    const index = alphabet.indexOf(char);
    if (index < 0) throw new Error('invalid totp secret');
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  const key = Buffer.from(bytes);
  const buf = Buffer.alloc(8);
  buf.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
  buf.writeUInt32BE(counter >>> 0, 4);
  const hmac = createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary = ((hmac[offset] & 0x7f) << 24) | (hmac[offset + 1] << 16) | (hmac[offset + 2] << 8) | hmac[offset + 3];
  return String(binary % 1_000_000).padStart(6, '0');
}

function totpCode(secret, at = Date.now()) {
  return hotp(secret, Math.floor(at / 1000 / 30));
}

async function unusedTotp(secret, used) {
  const minCounter = used.size ? Math.max(...used) : -1;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const current = Math.floor(Date.now() / 1000 / 30);
    for (const counter of [current, current + 1]) {
      if (counter <= minCounter) continue;
      used.add(counter);
      return hotp(secret, counter);
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error('could not get a fresh otp');
}

async function login(email, password, otp = '') {
  const jar = cookieJar();
  const csrfRes = await fetch(`${base}/api/auth/csrf`);
  jar.store(csrfRes);
  const { csrfToken } = await csrfRes.json();
  const body = new URLSearchParams({
    csrfToken,
    email,
    password,
    otp,
    callbackUrl: `${base}/app`,
    json: 'true',
  });
  const res = await fetch(`${base}/api/auth/callback/credentials`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      cookie: jar.header(),
    },
    body,
    redirect: 'manual',
  });
  jar.store(res);
  const sessionRes = await fetch(`${base}/api/auth/session`, { headers: { cookie: jar.header() } });
  jar.store(sessionRes);
  const session = await sessionRes.json();
  if (!session?.user?.email) throw new Error(`login failed for ${email}`);
  return { jar, session };
}

function authed(jar, path, init = {}) {
  const headers = new Headers(init.headers || {});
  headers.set('cookie', jar.header());
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (init.method && init.method !== 'GET') {
    headers.set('Origin', base);
    headers.set('Sec-Fetch-Site', 'same-origin');
  }
  return fetch(`${base}${path}`, { ...init, headers, redirect: init.redirect || 'manual' });
}

const results = [];
let admin;
let student;
let studentId = '';
let adminId = '';

results.push(await check('health endpoint reports database', async () => {
  const res = await fetch(`${base}/api/health`);
  if (!res.ok) throw new Error(`status ${res.status}`);
  const data = await res.json();
  if (data.ok !== true) throw new Error('health payload');
  if (Object.keys(data).join(',') !== 'ok') throw new Error('health leaked extra fields');
}));

results.push(await check('security headers', async () => {
  const res = await fetch(base);
  if (res.headers.get('x-frame-options') !== 'DENY') throw new Error('missing frame guard');
  if (res.headers.get('x-content-type-options') !== 'nosniff') throw new Error('missing nosniff');
  if (res.headers.get('referrer-policy') !== 'strict-origin-when-cross-origin') throw new Error('missing referrer policy');
  if (!res.headers.get('content-security-policy')?.includes("frame-ancestors 'none'")) throw new Error('missing csp');
  if (res.headers.get('x-powered-by')) throw new Error('x-powered-by exposed');
}));

results.push(await check('landing hides practice streak', async () => {
  const html = await (await fetch(base)).text();
  if (/racha/i.test(html)) throw new Error('landing still mentions streak');
}));

results.push(await check('admin api rejects anonymous users', async () => {
  const paths = [
    '/api/admin/users',
    '/api/admin/courses',
    '/api/admin/exams',
    '/api/admin/leads',
    '/api/admin/audit',
    '/api/admin/announcements',
    '/api/admin/levels',
  ];
  for (const path of paths) {
    const res = await fetch(`${base}${path}`);
    if (res.status !== 401) throw new Error(`${path} status ${res.status}`);
  }
}));

results.push(await check('student pages redirect without session', async () => {
  for (const path of ['/app', '/admin', '/admin/progreso', '/admin/usuarios']) {
    const res = await fetch(`${base}${path}`, { redirect: 'manual' });
    if (![302, 303, 307].includes(res.status)) throw new Error(`${path} status ${res.status}`);
  }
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

results.push(await check('cross origin mutations are rejected', async () => {
  const res = await fetch(`${base}/api/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example', 'Sec-Fetch-Site': 'cross-site' },
    body: JSON.stringify({ name: 'X', phone: '555', email: 'x@example.com', city: 'Guatemala', interest: 'info' }),
  });
  if (res.status !== 403) throw new Error(`status ${res.status}`);
}));

results.push(await check('admin password reset rejects anonymous users', async () => {
  const res = await fetch(`${base}/api/admin/users/demo/password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base, 'Sec-Fetch-Site': 'same-origin' },
    body: JSON.stringify({ password: 'CampusAdmin#2026', confirmPassword: 'CampusAdmin#2026' }),
  });
  if (res.status !== 401) throw new Error(`status ${res.status}`);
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

results.push(await check('demo accounts can sign in', async () => {
  admin = await login(adminEmail, adminPassword);
  student = await login(studentEmail, studentPassword);
  if (admin.session.user.role !== 'ADMIN') throw new Error('admin role missing');
  if (student.session.user.role !== 'STUDENT') throw new Error('student role missing');
}));

results.push(await check('student cannot use admin apis or pages', async () => {
  if (!student) throw new Error('student session missing');
  const api = await authed(student.jar, '/api/admin/users');
  if (api.status !== 403) throw new Error(`api status ${api.status}`);
  const page = await authed(student.jar, '/admin');
  if (![302, 303, 307].includes(page.status)) throw new Error(`page status ${page.status}`);
  const location = page.headers.get('location') || '';
  if (!location.includes('/app')) throw new Error(`redirect ${location}`);
}));

results.push(await check('student cannot change membership or reset passwords', async () => {
  if (!student || !admin) throw new Error('sessions missing');
  const users = await (await authed(admin.jar, '/api/admin/users')).json();
  const foundStudent = users.users.find((item) => item.email === studentEmail);
  const foundAdmin = users.users.find((item) => item.email === adminEmail);
  if (!foundStudent || !foundAdmin) throw new Error('demo users missing');
  studentId = foundStudent.id;
  adminId = foundAdmin.id;
  const membership = await authed(student.jar, `/api/admin/users/${studentId}`, {
    method: 'PATCH',
    body: JSON.stringify({ active: false }),
  });
  if (membership.status !== 403) throw new Error(`membership status ${membership.status}`);
  const level = await authed(student.jar, `/api/admin/users/${studentId}`, {
    method: 'PATCH',
    body: JSON.stringify({ level: 'Avanzado' }),
  });
  if (level.status !== 403) throw new Error(`level status ${level.status}`);
  const createLevel = await authed(student.jar, '/api/admin/levels', {
    method: 'POST',
    body: JSON.stringify({ name: 'Nivel oculto' }),
  });
  if (createLevel.status !== 403) throw new Error(`create level status ${createLevel.status}`);
  const reset = await authed(student.jar, `/api/admin/users/${studentId}/password`, {
    method: 'POST',
    body: JSON.stringify({ password: 'CampusTemp#2026', confirmPassword: 'CampusTemp#2026' }),
  });
  if (reset.status !== 403) throw new Error(`reset status ${reset.status}`);
}));

results.push(await check('admin cannot change another admin membership', async () => {
  if (!admin || !adminId) throw new Error('admin session missing');
  const res = await authed(admin.jar, `/api/admin/users/${adminId}`, {
    method: 'PATCH',
    body: JSON.stringify({ active: false }),
  });
  if (res.status !== 400) throw new Error(`status ${res.status}`);
}));

results.push(await check('admin rejects unsafe content links', async () => {
  if (!admin) throw new Error('admin session missing');
  const courses = await (await authed(admin.jar, '/api/admin/courses')).json();
  const moduleId = courses.courses?.[0]?.modules?.[0]?.id;
  if (!moduleId) throw new Error('module missing');
  const res = await authed(admin.jar, '/api/admin/contents', {
    method: 'POST',
    body: JSON.stringify({
      moduleId,
      title: 'Enlace inseguro',
      body: 'No debe guardarse',
      url: 'javascript:alert(1)',
    }),
  });
  if (res.status !== 400) throw new Error(`status ${res.status}`);
}));

results.push(await check('exam page hides correct answers before submit', async () => {
  if (!student) throw new Error('student session missing');
  const list = await authed(student.jar, '/app/examenes');
  const html = await list.text();
  const match = html.match(/\/app\/examenes\/([a-z0-9]+)/i);
  if (!match) throw new Error('exam link missing');
  const exam = await authed(student.jar, `/app/examenes/${match[1]}`);
  const page = await exam.text();
  if (page.includes('"correct"') || page.includes('question.correct')) {
    throw new Error('exam page leaked correct answers');
  }
}));

results.push(await check('inactive membership blocks student login', async () => {
  if (!admin || !studentId) throw new Error('admin session missing');
  const off = await authed(admin.jar, `/api/admin/users/${studentId}`, {
    method: 'PATCH',
    body: JSON.stringify({ active: false }),
  });
  if (!off.ok) throw new Error(`deactivate status ${off.status}`);
  try {
    await login(studentEmail, studentPassword);
    throw new Error('inactive student signed in');
  } catch (error) {
    if (error instanceof Error && error.message === 'inactive student signed in') throw error;
  } finally {
    const on = await authed(admin.jar, `/api/admin/users/${studentId}`, {
      method: 'PATCH',
      body: JSON.stringify({ active: true }),
    });
    if (!on.ok) throw new Error(`reactivate status ${on.status}`);
  }
}));

results.push(await check('otp stays optional until the account owner enables it', async () => {
  if (!admin || !student || !studentId) throw new Error('sessions missing');
  const anonymous = await fetch(`${base}/api/account/otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base, 'Sec-Fetch-Site': 'same-origin' },
    body: JSON.stringify({ action: 'setup', password: studentPassword }),
  });
  if (anonymous.status !== 401) throw new Error(`anonymous otp status ${anonymous.status}`);

  const setup = await authed(student.jar, '/api/account/otp', {
    method: 'POST',
    body: JSON.stringify({ action: 'setup', password: studentPassword }),
  });
  const setupData = await setup.json();
  if (!setup.ok || !setupData.secret) throw new Error(`setup status ${setup.status}`);
  const secret = String(setupData.secret).replace(/\s+/g, '');
  const used = new Set();
  const confirmCode = await unusedTotp(secret, used);
  const confirm = await authed(student.jar, '/api/account/otp', {
    method: 'POST',
    body: JSON.stringify({ action: 'confirm', code: confirmCode }),
  });
  if (!confirm.ok) throw new Error(`confirm status ${confirm.status}`);

  try {
    try {
      await login(studentEmail, studentPassword);
      throw new Error('student signed in without otp');
    } catch (error) {
      if (error instanceof Error && error.message === 'student signed in without otp') throw error;
    }

    const loginCode = await unusedTotp(secret, used);
    student = await login(studentEmail, studentPassword, loginCode);
  } finally {
    const disable = await authed(admin.jar, `/api/admin/users/${studentId}/otp`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
    if (!disable.ok) throw new Error(`admin disable status ${disable.status}`);
    student = await login(studentEmail, studentPassword);
  }
}));

results.push(await check('admin can enable and disable a personal otp', async () => {
  if (!admin) throw new Error('admin session missing');
  const setup = await authed(admin.jar, '/api/account/otp', {
    method: 'POST',
    body: JSON.stringify({ action: 'setup', password: adminPassword }),
  });
  const setupData = await setup.json();
  if (!setup.ok || !setupData.secret) throw new Error(`admin setup status ${setup.status}`);
  const secret = String(setupData.secret).replace(/\s+/g, '');
  const used = new Set();
  const confirm = await authed(admin.jar, '/api/account/otp', {
    method: 'POST',
    body: JSON.stringify({ action: 'confirm', code: await unusedTotp(secret, used) }),
  });
  if (!confirm.ok) throw new Error(`admin confirm status ${confirm.status}`);
  try {
    try {
      await login(adminEmail, adminPassword);
      throw new Error('admin signed in without otp');
    } catch (error) {
      if (error instanceof Error && error.message === 'admin signed in without otp') throw error;
    }
    admin = await login(adminEmail, adminPassword, await unusedTotp(secret, used));
    const disable = await authed(admin.jar, '/api/account/otp', {
      method: 'POST',
      body: JSON.stringify({
        action: 'disable',
        password: adminPassword,
        code: await unusedTotp(secret, used),
      }),
    });
    if (!disable.ok) throw new Error(`admin disable status ${disable.status}`);
  } finally {
    admin = await login(adminEmail, adminPassword).catch(async () => {
      const recovered = await login(adminEmail, adminPassword, await unusedTotp(secret, used));
      await authed(recovered.jar, '/api/account/otp', {
        method: 'POST',
        body: JSON.stringify({ action: 'disable', password: adminPassword, code: await unusedTotp(secret, used) }),
      });
      return login(adminEmail, adminPassword);
    });
  }
}));

results.push(await check('admin can reset a student password and restore it', async () => {
  if (!admin || !studentId) throw new Error('admin session missing');
  const temp = 'CampusTemp#2026';
  const reset = await authed(admin.jar, `/api/admin/users/${studentId}/password`, {
    method: 'POST',
    body: JSON.stringify({ password: temp, confirmPassword: temp }),
  });
  if (!reset.ok) throw new Error(`reset status ${reset.status}`);
  try {
    await login(studentEmail, temp);
  } finally {
    const restore = await authed(admin.jar, `/api/admin/users/${studentId}/password`, {
      method: 'POST',
      body: JSON.stringify({ password: studentPassword, confirmPassword: studentPassword }),
    });
    if (!restore.ok) throw new Error(`restore status ${restore.status}`);
  }
}));

if (results.some((item) => !item)) process.exit(1);
console.log('Security scan passed');
