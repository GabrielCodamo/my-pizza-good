-- AlterTable
ALTER TABLE "Pedido" ADD COLUMN "codigoEntrega" TEXT,
ADD COLUMN "preparoEm" TIMESTAMP(3),
ADD COLUMN "saiuEm" TIMESTAMP(3),
ADD COLUMN "entregueEm" TIMESTAMP(3);

-- Pedidos que já estavam na rua também precisam de um código
UPDATE "Pedido" SET "codigoEntrega" = lpad(floor(random() * 10000)::int::text, 4, '0') WHERE "status" = 'SAIU_PARA_ENTREGA';
