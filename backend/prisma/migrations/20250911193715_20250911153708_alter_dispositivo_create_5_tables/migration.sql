/*
  Warnings:

  - You are about to drop the `Dispositivo` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE `Dispositivo`;

-- CreateTable
CREATE TABLE `dispositivo` (
    `id_dispositivo` CHAR(36) NOT NULL,
    `tx_fabricante` VARCHAR(40) NOT NULL,
    `tx_modelo` VARCHAR(100) NOT NULL,
    `dt_created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `dt_updated_at` DATETIME(3) NULL,

    INDEX `dispositivo_tx_fabricante_idx`(`tx_fabricante`),
    INDEX `dispositivo_tx_modelo_idx`(`tx_modelo`),
    PRIMARY KEY (`id_dispositivo`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuario` (
    `id_usuario` CHAR(36) NOT NULL,
    `tx_username` VARCHAR(30) NOT NULL,
    `tx_nome` VARCHAR(45) NOT NULL,
    `dt_nascimento` DATE NOT NULL,
    `tx_tipo` CHAR(1) NOT NULL,

    UNIQUE INDEX `usuario_tx_username_key`(`tx_username`),
    INDEX `usuario_tx_username_idx`(`tx_username`),
    PRIMARY KEY (`id_usuario`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `caracteristica` (
    `id_caracteristica` CHAR(36) NOT NULL,
    `tx_tipo` VARCHAR(45) NOT NULL,
    `tx_descricao` VARCHAR(45) NOT NULL,

    PRIMARY KEY (`id_caracteristica`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `caracteristica_dispositivo` (
    `id_cat_dispositivo` CHAR(36) NOT NULL,
    `id_caracteristica` VARCHAR(191) NOT NULL,
    `id_dispositivo` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id_cat_dispositivo`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `favorito` (
    `id_favorito` CHAR(36) NOT NULL,
    `id_usuario` VARCHAR(191) NOT NULL,
    `id_cat_dispositivo` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id_favorito`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pesquisa` (
    `id_pesquisa` CHAR(36) NOT NULL,
    `id_usuario` VARCHAR(191) NOT NULL,
    `id_caracteristica` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id_pesquisa`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `caracteristica_dispositivo` ADD CONSTRAINT `caracteristica_dispositivo_id_caracteristica_fkey` FOREIGN KEY (`id_caracteristica`) REFERENCES `caracteristica`(`id_caracteristica`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `caracteristica_dispositivo` ADD CONSTRAINT `caracteristica_dispositivo_id_dispositivo_fkey` FOREIGN KEY (`id_dispositivo`) REFERENCES `dispositivo`(`id_dispositivo`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `favorito` ADD CONSTRAINT `favorito_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `favorito` ADD CONSTRAINT `favorito_id_cat_dispositivo_fkey` FOREIGN KEY (`id_cat_dispositivo`) REFERENCES `caracteristica_dispositivo`(`id_cat_dispositivo`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pesquisa` ADD CONSTRAINT `pesquisa_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pesquisa` ADD CONSTRAINT `pesquisa_id_caracteristica_fkey` FOREIGN KEY (`id_caracteristica`) REFERENCES `caracteristica`(`id_caracteristica`) ON DELETE RESTRICT ON UPDATE CASCADE;
