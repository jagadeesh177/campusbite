-- Google sign-in now runs on CampusBite's own domain: store Google's account id.
-- Additive only: no data is changed or removed.
ALTER TABLE "User" ADD COLUMN "googleSub" TEXT;
CREATE UNIQUE INDEX "User_googleSub_key" ON "User"("googleSub");
