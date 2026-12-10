-- AlterTable
ALTER TABLE "Inquiry"
ADD COLUMN "trackingCode" TEXT,
ADD COLUMN "idempotencyKey" TEXT,
ADD COLUMN "categoryId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Inquiry_trackingCode_key" ON "Inquiry"("trackingCode");

-- CreateIndex
CREATE UNIQUE INDEX "Inquiry_ownerId_idempotencyKey_key" ON "Inquiry"("ownerId", "idempotencyKey");

-- CreateIndex
CREATE INDEX "Inquiry_categoryId_idx" ON "Inquiry"("categoryId");

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
