-- Três tipos de conta no lugar do sim/não. Quem era da equipe continua sendo da equipe
CREATE TYPE "Acesso" AS ENUM ('CLIENTE', 'EQUIPE', 'ADMIN');
ALTER TABLE "Usuario" ADD COLUMN "acesso" "Acesso" NOT NULL DEFAULT 'CLIENTE';
UPDATE "Usuario" SET "acesso" = 'EQUIPE' WHERE "admin";
ALTER TABLE "Usuario" DROP COLUMN "admin";

-- Fotos enviadas pelo admin
CREATE TABLE "FotoPizza" (
    "id" TEXT NOT NULL,
    "imagem" BYTEA NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FotoPizza_pkey" PRIMARY KEY ("id")
);

-- Ajustes da loja: uma linha só
CREATE TABLE "Configuracao" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "taxaEntregaCentavos" INTEGER NOT NULL DEFAULT 1000,
    "formasPagamento" "FormaPagamento"[] DEFAULT ARRAY['PIX', 'CARTAO', 'DINHEIRO']::"FormaPagamento"[],
    "pausada" BOOLEAN NOT NULL DEFAULT false,
    "usarHorario" BOOLEAN NOT NULL DEFAULT false,
    "horarios" JSONB NOT NULL DEFAULT '[]',
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Configuracao_pkey" PRIMARY KEY ("id")
);

-- Vendas do dia e do mês
CREATE INDEX "Pedido_criadoEm_idx" ON "Pedido"("criadoEm");
