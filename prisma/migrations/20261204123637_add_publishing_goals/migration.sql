-- CreateTable
CREATE TABLE "PublishingGoal" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'ALL',
    "platform" TEXT NOT NULL DEFAULT 'ALL',
    "targetCount" INTEGER NOT NULL,
    "periodStart" DATETIME NOT NULL,
    "periodEnd" DATETIME NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "PublishingGoal_periodStart_periodEnd_idx" ON "PublishingGoal"("periodStart", "periodEnd");
