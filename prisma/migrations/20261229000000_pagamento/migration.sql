-- CreateEnum
CREATE TYPE "FormaPagamento" AS ENUM ('PIX', 'CARTAO', 'DINHEIRO');

-- AlterEnum
ALTER TYPE "StatusPedido" ADD VALUE 'AGUARDANDO_PAGAMENTO';

-- AlterTable
ALTER TABLE "Pedido" ADD COLUMN     "enderecoEntrega" TEXT NOT NULL,
ADD COLUMN     "entregaCentavos" INTEGER NOT NULL,
ADD COLUMN     "formaPagamento" "FormaPagamento" NOT NULL,
ADD COLUMN     "observacao" TEXT,
ADD COLUMN     "pagamentoStripe" TEXT,
ADD COLUMN     "pagoEm" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Pedido_pagamentoStripe_key" ON "Pedido"("pagamentoStripe");

