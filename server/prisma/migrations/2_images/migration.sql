-- CreateTable
CREATE TABLE "images" (
    "user_id" INTEGER NOT NULL,
    "slot" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "data" BLOB NOT NULL,
    "position" INTEGER NOT NULL,
    "changed" BIGINT NOT NULL,

    PRIMARY KEY ("user_id", "slot"),
    CONSTRAINT "images_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
