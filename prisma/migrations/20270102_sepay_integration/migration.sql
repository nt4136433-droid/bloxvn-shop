-- SePay VietQR integration migration (compatible with existing Supabase PostgreSQL schema)
-- Do NOT run automatically on production without confirmation.

ALTER TABLE "public"."Order"
  ADD COLUMN IF NOT EXISTS "paymentCode" TEXT,
  ADD COLUMN IF NOT EXISTS "paymentStatus" TEXT NOT NULL DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS "paidAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "expiresAt" TIMESTAMP(3);

CREATE UNIQUE INDEX IF NOT EXISTS "Order_paymentCode_key"
  ON "public"."Order"("paymentCode");

CREATE TABLE IF NOT EXISTS "public"."SepayTransaction" (
  "id" TEXT NOT NULL,
  "sepayId" INTEGER NOT NULL,
  "gateway" TEXT,
  "transactionDate" TEXT,
  "accountNumber" TEXT,
  "transferType" TEXT NOT NULL,
  "transferAmount" INTEGER NOT NULL,
  "code" TEXT,
  "content" TEXT NOT NULL,
  "referenceCode" TEXT,
  "orderId" TEXT,
  "matchStatus" TEXT NOT NULL DEFAULT 'unmatched',
  "note" TEXT,
  "rawPayload" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SepayTransaction_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "SepayTransaction_sepayId_key"
  ON "public"."SepayTransaction"("sepayId");

ALTER TABLE "public"."SepayTransaction" ENABLE ROW LEVEL SECURITY;
