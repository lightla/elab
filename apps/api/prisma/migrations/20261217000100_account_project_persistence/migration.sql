CREATE TABLE "Account" (
  "id" UUID NOT NULL,
  "username" VARCHAR(40) NOT NULL,
  "name" VARCHAR(100) NOT NULL,
  "role" VARCHAR(16) NOT NULL DEFAULT 'staff',
  "active" BOOLEAN NOT NULL DEFAULT true,
  "passwordSalt" VARCHAR(64) NOT NULL,
  "passwordHash" VARCHAR(128) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Account_username_key" ON "Account"("username");
CREATE INDEX "Account_active_role_idx" ON "Account"("active", "role");

CREATE TABLE "AuthSession" (
  "id" UUID NOT NULL,
  "accountId" UUID NOT NULL,
  "tokenHash" VARCHAR(64) NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "revokedAt" TIMESTAMP(3),
  "deviceLabel" VARCHAR(120),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuthSession_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AuthSession_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AuthSession_tokenHash_key" ON "AuthSession"("tokenHash");
CREATE INDEX "AuthSession_accountId_expiresAt_idx" ON "AuthSession"("accountId", "expiresAt");
CREATE INDEX "AuthSession_expiresAt_revokedAt_idx" ON "AuthSession"("expiresAt", "revokedAt");

CREATE TABLE "LearningProject" (
  "id" UUID NOT NULL,
  "ownerAccountId" UUID NOT NULL,
  "slug" VARCHAR(48) NOT NULL,
  "name" VARCHAR(60) NOT NULL,
  "blueprint" JSONB NOT NULL,
  "schemaVersion" INTEGER NOT NULL,
  "revision" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),
  CONSTRAINT "LearningProject_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "LearningProject_ownerAccountId_fkey" FOREIGN KEY ("ownerAccountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "LearningProject_ownerAccountId_slug_key" ON "LearningProject"("ownerAccountId", "slug");
CREATE UNIQUE INDEX "LearningProject_id_ownerAccountId_key" ON "LearningProject"("id", "ownerAccountId");
CREATE INDEX "LearningProject_ownerAccountId_updatedAt_idx" ON "LearningProject"("ownerAccountId", "updatedAt");
CREATE INDEX "LearningProject_ownerAccountId_deletedAt_idx" ON "LearningProject"("ownerAccountId", "deletedAt");

CREATE TABLE "LearningProjectSession" (
  "id" UUID NOT NULL,
  "ownerAccountId" UUID NOT NULL,
  "projectId" UUID NOT NULL,
  "payload" JSONB NOT NULL,
  "revision" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "LearningProjectSession_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "LearningProjectSession_ownerAccountId_fkey" FOREIGN KEY ("ownerAccountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "LearningProjectSession_project_owner_fkey" FOREIGN KEY ("projectId", "ownerAccountId") REFERENCES "LearningProject"("id", "ownerAccountId") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "LearningProjectSession_ownerAccountId_projectId_key" ON "LearningProjectSession"("ownerAccountId", "projectId");
CREATE UNIQUE INDEX "LearningProjectSession_projectId_ownerAccountId_key" ON "LearningProjectSession"("projectId", "ownerAccountId");
CREATE INDEX "LearningProjectSession_ownerAccountId_updatedAt_idx" ON "LearningProjectSession"("ownerAccountId", "updatedAt");
