-- AlterTable
ALTER TABLE "Tender" ADD COLUMN "detailHtmlText" TEXT;
ALTER TABLE "Tender" ADD COLUMN "detailJson" TEXT;
ALTER TABLE "Tender" ADD COLUMN "detailsFetchedAt" DATETIME;
ALTER TABLE "Tender" ADD COLUMN "documentsJson" TEXT;
ALTER TABLE "Tender" ADD COLUMN "financialInfo" TEXT;
ALTER TABLE "Tender" ADD COLUMN "importantDates" TEXT;
ALTER TABLE "Tender" ADD COLUMN "notesPublic" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'BID_TEAM',
    "department" TEXT,
    "jobTitle" TEXT,
    "phone" TEXT,
    "managerId" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "User_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_User" ("active", "createdAt", "department", "email", "id", "name", "passwordHash", "role", "updatedAt") SELECT "active", "createdAt", "department", "email", "id", "name", "passwordHash", "role", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
