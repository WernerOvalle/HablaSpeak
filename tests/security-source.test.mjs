import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function read(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
}

test('exam page does not send correct answers to the browser', () => {
  const page = read('src/app/app/examenes/[id]/page.tsx');
  const form = read('src/components/ExamForm.tsx');
  assert.equal(page.includes('correct:'), false);
  assert.match(page, /prompt: question\.prompt/);
  assert.equal(form.includes('question.correct'), false);
  assert.match(form, /FILL_BLANK/);
  assert.match(form, /Completa la palabra que falta/);
});

test('seed does not reset passwords or rewrite academy courses', () => {
  const seed = read('prisma/seed.js');
  assert.equal(seed.includes('hashedPassword: hashPassword(adminPassword), role:'), false);
  assert.match(seed, /update: \{\}/);
  assert.equal(seed.includes('prisma.question.deleteMany'), false);
  assert.equal(seed.includes('prisma.module.deleteMany'), false);
});

test('docker ignore keeps secrets out of the image', () => {
  const ignore = read('.dockerignore');
  assert.match(ignore, /^\.env$/m);
  assert.match(ignore, /^\.env\.\*$/m);
});

test('public landing does not show a practice streak', () => {
  const landing = read('src/components/LandingHero.tsx');
  assert.equal(/racha/i.test(landing), false);
});

test('students and courses can be grouped by level', () => {
  const schema = read('prisma/schema.prisma');
  const usersPage = read('src/app/admin/usuarios/page.tsx');
  const coursesPage = read('src/app/admin/cursos/page.tsx');
  const studentCourses = read('src/app/app/cursos/page.tsx');
  const levelsPage = read('src/app/admin/niveles/page.tsx');
  const studentCatalog = read('src/app/app/niveles/page.tsx');
  assert.match(schema, /model Level/);
  assert.match(schema, /level\s+String\s+@default\("Inicial"\)/);
  assert.match(usersPage, /groupByLevel/);
  assert.match(coursesPage, /groupByLevel/);
  assert.match(studentCourses, /groupByLevelPreferred/);
  assert.match(levelsPage, /Catálogo de niveles/);
  assert.match(studentCatalog, /Catálogo de niveles/);
});

test('otp stays optional and off by default', () => {
  const schema = read('prisma/schema.prisma');
  const login = read('src/app/login/page.tsx');
  const auth = read('src/lib/auth.ts');
  const profile = read('src/app/app/perfil/page.tsx');
  const adminAccount = read('src/app/admin/cuenta/page.tsx');
  const seed = read('prisma/seed.js');
  assert.match(schema, /totpEnabled\s+Boolean\s+@default\(false\)/);
  assert.match(login, /OTP_REQUIRED/);
  assert.match(auth, /OTP_REQUIRED/);
  assert.match(profile, /OtpForm/);
  assert.match(adminAccount, /OtpForm/);
  assert.equal(seed.includes('totpEnabled: true'), false);
});

test('student notes stay in the browser and materials stay as links', () => {
  const notesPage = read('src/app/app/notas/page.tsx');
  const notesPad = read('src/components/NotesPad.tsx');
  const notesExport = read('src/components/NotesExport.tsx');
  const adminCourses = read('src/app/admin/cursos/page.tsx');
  const contentsApi = read('src/app/api/admin/contents/route.ts');
  const schema = read('prisma/schema.prisma');
  assert.match(notesPage, /STUDENT/);
  assert.match(notesPad, /solo en este navegador/);
  assert.match(notesExport, /Exportar todas las notas en Markdown/);
  assert.match(adminCourses, /downloadUrl|enlace de descarga|Subir lección y material/);
  assert.match(contentsApi, /safeDownloadUrl/);
  assert.match(schema, /downloadUrl/);
  assert.equal(contentsApi.includes('writeFile'), false);
});
