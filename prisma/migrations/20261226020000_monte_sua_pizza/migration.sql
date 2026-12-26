-- CreateEnum
CREATE TYPE "GrupoOpcao" AS ENUM ('MASSA', 'RECHEIO', 'FINALIZACAO');

-- CreateTable
CREATE TABLE "TamanhoMontagem" (
    "tamanho" "Tamanho" NOT NULL,
    "fatias" INTEGER NOT NULL,
    "precoCentavos" INTEGER NOT NULL,

    CONSTRAINT "TamanhoMontagem_pkey" PRIMARY KEY ("tamanho")
);

-- CreateTable
CREATE TABLE "OpcaoMontagem" (
    "id" SERIAL NOT NULL,
    "grupo" "GrupoOpcao" NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "precoCentavos" INTEGER NOT NULL DEFAULT 0,
    "aceitaRecheio" BOOLEAN NOT NULL DEFAULT false,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "ativo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "OpcaoMontagem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OpcaoMontagem_grupo_nome_key" ON "OpcaoMontagem"("grupo", "nome");

