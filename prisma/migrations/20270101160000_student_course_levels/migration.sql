-- AlterTable
ALTER TABLE "User" ADD COLUMN "level" TEXT NOT NULL DEFAULT 'Inicial';

UPDATE "Course" SET "level" = 'Inicial' WHERE lower("level") = 'inicial';
UPDATE "Course" SET "level" = 'Básico' WHERE lower("level") IN ('basico', 'básico');
UPDATE "Course" SET "level" = 'Intermedio' WHERE lower("level") = 'intermedio';
UPDATE "Course" SET "level" = 'Avanzado' WHERE lower("level") = 'avanzado';

-- CreateTable
CREATE TABLE "Level" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Level_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Level_name_key" ON "Level"("name");

INSERT INTO "Level" ("id", "name", "sortOrder", "updatedAt") VALUES
  ('level-inicial', 'Inicial', 1, CURRENT_TIMESTAMP),
  ('level-basico', 'Básico', 2, CURRENT_TIMESTAMP),
  ('level-intermedio', 'Intermedio', 3, CURRENT_TIMESTAMP),
  ('level-avanzado', 'Avanzado', 4, CURRENT_TIMESTAMP);

INSERT INTO "Level" ("id", "name", "sortOrder", "updatedAt")
SELECT
  'level-extra-' || substr(md5(src.level), 1, 16),
  src.level,
  4 + row_number() OVER (ORDER BY src.level),
  CURRENT_TIMESTAMP
FROM (SELECT DISTINCT "level" FROM "Course") AS src
WHERE src.level <> ''
  AND NOT EXISTS (
    SELECT 1 FROM "Level" existing WHERE lower(existing.name) = lower(src.level)
  );
