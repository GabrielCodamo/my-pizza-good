-- CreateEnum
CREATE TYPE "Encerramento" AS ENUM ('CODIGO', 'AVISO_DO_CLIENTE', 'SEM_CODIGO');

-- AlterTable
ALTER TABLE "Pedido" ADD COLUMN "avisoRecebidoEm" TIMESTAMP(3),
ADD COLUMN "encerradoPor" "Encerramento";
