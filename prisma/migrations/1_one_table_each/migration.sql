-- CreateTable
CREATE TABLE "tasks" (
    "user_id" INTEGER NOT NULL,
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "notes" TEXT NOT NULL,
    "date" TEXT,
    "period" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "project" TEXT NOT NULL,
    "leaf" BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY ("user_id", "id"),
    CONSTRAINT "tasks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "checklist_items" (
    "user_id" INTEGER NOT NULL,
    "task_id" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "done" BOOLEAN NOT NULL,

    PRIMARY KEY ("user_id", "task_id", "id"),
    CONSTRAINT "checklist_items_user_id_task_id_fkey" FOREIGN KEY ("user_id", "task_id") REFERENCES "tasks" ("user_id", "id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "habits" (
    "user_id" INTEGER NOT NULL,
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "days" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "start" TEXT NOT NULL,

    PRIMARY KEY ("user_id", "id"),
    CONSTRAINT "habits_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "habit_checks" (
    "user_id" INTEGER NOT NULL,
    "habit_id" TEXT NOT NULL,
    "date" TEXT NOT NULL,

    PRIMARY KEY ("user_id", "habit_id", "date"),
    CONSTRAINT "habit_checks_user_id_habit_id_fkey" FOREIGN KEY ("user_id", "habit_id") REFERENCES "habits" ("user_id", "id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "events" (
    "user_id" INTEGER NOT NULL,
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "end" TEXT NOT NULL,
    "repeat" TEXT NOT NULL,
    "place" TEXT NOT NULL,
    "notes" TEXT NOT NULL,
    "until" TEXT NOT NULL DEFAULT '',

    PRIMARY KEY ("user_id", "id"),
    CONSTRAINT "events_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "event_skips" (
    "user_id" INTEGER NOT NULL,
    "event_id" TEXT NOT NULL,
    "date" TEXT NOT NULL,

    PRIMARY KEY ("user_id", "event_id", "date"),
    CONSTRAINT "event_skips_user_id_event_id_fkey" FOREIGN KEY ("user_id", "event_id") REFERENCES "events" ("user_id", "id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "folders" (
    "user_id" INTEGER NOT NULL,
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "color" TEXT NOT NULL,

    PRIMARY KEY ("user_id", "id"),
    CONSTRAINT "folders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "notes" (
    "user_id" INTEGER NOT NULL,
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "pinned" BOOLEAN NOT NULL,
    "changed" TEXT NOT NULL,

    PRIMARY KEY ("user_id", "id"),
    CONSTRAINT "notes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "categories" (
    "user_id" INTEGER NOT NULL,
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "budget" INTEGER NOT NULL,
    "hidden" BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY ("user_id", "id"),
    CONSTRAINT "categories_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "cards" (
    "user_id" INTEGER NOT NULL,
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "close" INTEGER NOT NULL,
    "due" INTEGER NOT NULL,

    PRIMARY KEY ("user_id", "id"),
    CONSTRAINT "cards_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "entries" (
    "user_id" INTEGER NOT NULL,
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "date" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "card_id" TEXT,
    "times" INTEGER NOT NULL,
    "end" TEXT NOT NULL,

    PRIMARY KEY ("user_id", "id"),
    CONSTRAINT "entries_user_id_card_id_fkey" FOREIGN KEY ("user_id", "card_id") REFERENCES "cards" ("user_id", "id") ON DELETE NO ACTION ON UPDATE CASCADE,
    CONSTRAINT "entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "entry_payments" (
    "user_id" INTEGER NOT NULL,
    "entry_id" TEXT NOT NULL,
    "month" TEXT NOT NULL,

    PRIMARY KEY ("user_id", "entry_id", "month"),
    CONSTRAINT "entry_payments_user_id_entry_id_fkey" FOREIGN KEY ("user_id", "entry_id") REFERENCES "entries" ("user_id", "id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "goals" (
    "user_id" INTEGER NOT NULL,
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "target" INTEGER NOT NULL,
    "saved" INTEGER NOT NULL,

    PRIMARY KEY ("user_id", "id"),
    CONSTRAINT "goals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "preferences" (
    "user_id" INTEGER NOT NULL,
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "value" TEXT NOT NULL,

    PRIMARY KEY ("user_id", "id"),
    CONSTRAINT "preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "entries_user_id_card_id_idx" ON "entries"("user_id", "card_id");

-- Leva os dados que estavam em JSON para as tabelas novas
INSERT INTO "tasks" ("user_id", "id", "position", "title", "notes", "date", "period", "status", "priority", "project", "leaf")
SELECT i.user_id, i.id, i.position, json_extract(i.data, '$.title'), json_extract(i.data, '$.notes'), json_extract(i.data, '$.date'), json_extract(i.data, '$.period'), json_extract(i.data, '$.status'), json_extract(i.data, '$.priority'), json_extract(i.data, '$.project'), COALESCE(json_extract(i.data, '$.leaf'), 0)
FROM items i WHERE i.collection = 'tarefas';
INSERT OR IGNORE INTO "checklist_items" ("user_id", "task_id", "id", "position", "text", "done")
SELECT i.user_id, i.id, json_extract(e.value, '$.id'), e.key, json_extract(e.value, '$.text'), json_extract(e.value, '$.done')
FROM items i, json_each(i.data, '$.checklist') e WHERE i.collection = 'tarefas';
INSERT INTO "habits" ("user_id", "id", "position", "name", "icon", "color", "days", "time", "start")
SELECT i.user_id, i.id, i.position, json_extract(i.data, '$.name'), json_extract(i.data, '$.icon'), json_extract(i.data, '$.color'), COALESCE((SELECT group_concat(e.value) FROM json_each(i.data, '$.days') e), ''), json_extract(i.data, '$.time'), json_extract(i.data, '$.start')
FROM items i WHERE i.collection = 'habitos';
INSERT OR IGNORE INTO "habit_checks" ("user_id", "habit_id", "date")
SELECT i.user_id, i.id, e.value FROM items i, json_each(i.data, '$.done') e WHERE i.collection = 'habitos';
INSERT INTO "events" ("user_id", "id", "position", "title", "date", "type", "time", "end", "repeat", "place", "notes", "until")
SELECT i.user_id, i.id, i.position, json_extract(i.data, '$.title'), json_extract(i.data, '$.date'), json_extract(i.data, '$.type'), json_extract(i.data, '$.time'), json_extract(i.data, '$.end'), json_extract(i.data, '$.repeat'), json_extract(i.data, '$.place'), json_extract(i.data, '$.notes'), COALESCE(json_extract(i.data, '$.until'), '')
FROM items i WHERE i.collection = 'agenda';
INSERT OR IGNORE INTO "event_skips" ("user_id", "event_id", "date")
SELECT i.user_id, i.id, e.value FROM items i, json_each(i.data, '$.skip') e WHERE i.collection = 'agenda';
INSERT INTO "folders" ("user_id", "id", "position", "name", "icon", "color")
SELECT i.user_id, i.id, i.position, json_extract(i.data, '$.name'), json_extract(i.data, '$.icon'), json_extract(i.data, '$.color')
FROM items i WHERE i.collection = 'pastas';
INSERT INTO "notes" ("user_id", "id", "position", "kind", "title", "text", "url", "pinned", "changed")
SELECT i.user_id, i.id, i.position, json_extract(i.data, '$.kind'), json_extract(i.data, '$.title'), json_extract(i.data, '$.text'), json_extract(i.data, '$.url'), json_extract(i.data, '$.pinned'), json_extract(i.data, '$.changed')
FROM items i WHERE i.collection = 'notas';
INSERT INTO "categories" ("user_id", "id", "position", "name", "type", "icon", "budget", "hidden")
SELECT i.user_id, i.id, i.position, json_extract(i.data, '$.name'), json_extract(i.data, '$.type'), json_extract(i.data, '$.icon'), json_extract(i.data, '$.budget'), COALESCE(json_extract(i.data, '$.hidden'), 0)
FROM items i WHERE i.collection = 'categorias';
INSERT INTO "cards" ("user_id", "id", "position", "name", "tag", "color", "close", "due")
SELECT i.user_id, i.id, i.position, json_extract(i.data, '$.name'), json_extract(i.data, '$.tag'), json_extract(i.data, '$.color'), json_extract(i.data, '$.close'), json_extract(i.data, '$.due')
FROM items i WHERE i.collection = 'cartoes';
INSERT INTO "entries" ("user_id", "id", "position", "type", "title", "amount", "date", "category", "card_id", "times", "end")
SELECT i.user_id, i.id, i.position, json_extract(i.data, '$.type'), json_extract(i.data, '$.title'), json_extract(i.data, '$.amount'), json_extract(i.data, '$.date'), json_extract(i.data, '$.category'), (SELECT c.id FROM cards c WHERE c.user_id = i.user_id AND c.id = json_extract(i.data, '$.cardId')), json_extract(i.data, '$.times'), json_extract(i.data, '$.end')
FROM items i WHERE i.collection = 'lancamentos';
INSERT OR IGNORE INTO "entry_payments" ("user_id", "entry_id", "month")
SELECT i.user_id, i.id, e.value FROM items i, json_each(i.data, '$.paid') e WHERE i.collection = 'lancamentos';
INSERT INTO "goals" ("user_id", "id", "position", "name", "icon", "target", "saved")
SELECT i.user_id, i.id, i.position, json_extract(i.data, '$.name'), json_extract(i.data, '$.icon'), json_extract(i.data, '$.target'), json_extract(i.data, '$.saved')
FROM items i WHERE i.collection = 'metas';
INSERT INTO "preferences" ("user_id", "id", "position", "value")
SELECT i.user_id, i.id, i.position, i.data -> '$.value'
FROM items i WHERE i.collection = 'preferencias';

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "items";
PRAGMA foreign_keys=on;
