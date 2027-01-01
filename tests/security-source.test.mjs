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
