-- CreateTable
CREATE TABLE "Tentativa" (
    "chave" TEXT NOT NULL,
    "total" INTEGER NOT NULL,
    "expiraEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tentativa_pkey" PRIMARY KEY ("chave")
);

-- CreateIndex
CREATE INDEX "Tentativa_expiraEm_idx" ON "Tentativa"("expiraEm");

